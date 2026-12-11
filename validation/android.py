import json
from pathlib import Path
import re
import subprocess
import time
import xml.etree.ElementTree as ET

out = Path('output/android')
out.mkdir(parents=True, exist_ok=True)
checks = 0


def adb(*args):
    return subprocess.check_output(['adb', *args], stderr=subprocess.STDOUT)


def nodes():
    try:
        adb('shell', 'rm', '-f', '/sdcard/window.xml')
        adb('shell', 'uiautomator', 'dump', '/sdcard/window.xml')
        current = list(ET.fromstring(adb('shell', 'cat', '/sdcard/window.xml')).iter('node'))
        if any("Pixel Launcher isn't responding" in n.get('text', '') for n in current):
            # A system launcher ANR can obscure an otherwise healthy Expo app.
            # Never dismiss an ANR belonging to the app under test.
            close = next(n for n in current if n.get('text', '') == 'Close app')
            x1,y1,x2,y2 = map(int,re.findall(r'\d+',close.get('bounds')))
            adb('shell','input','tap',str((x1+x2)//2),str((y1+y2)//2))
            print('HW8_SYSTEM_LAUNCHER_ANR_DISMISSED', flush=True)
            time.sleep(1)
            return []
        if any('This is the developer menu' in n.get('text', '') for n in current) and any(n.get('text','') == 'Continue' for n in current):
            button = next(n for n in current if n.get('text','') == 'Continue')
            x1,y1,x2,y2 = map(int,re.findall(r'\d+',button.get('bounds')))
            adb('shell','input','tap',str((x1+x2)//2),str((y1+y2)//2))
            print('HW8_EXPO_DEVELOPER_MENU_DISMISSED', flush=True)
            time.sleep(1)
            return []
        if any('Connected to expo-cli' in n.get('text','') for n in current) and any(n.get('text','') == 'Reload' for n in current):
            # Expo's tutorial Continue reveals the actual developer sheet.
            candidates = []
            for n in current:
                if n.get('clickable') != 'true': continue
                x1,y1,x2,y2 = map(int,re.findall(r'\d+',n.get('bounds')))
                if x1 > 320 and 0 < x2-x1 < 80 and 0 < y2-y1 < 80:
                    candidates.append((y1,x1,y2,x2))
            assert candidates, 'Expo developer sheet close button'
            y1,x1,y2,x2 = min(candidates)
            adb('shell','input','tap',str((x1+x2)//2),str((y1+y2)//2))
            print('HW8_EXPO_DEVELOPER_SHEET_CLOSED', flush=True)
            time.sleep(1)
            return []
        return current
    except (subprocess.CalledProcessError, ET.ParseError):
        return []  # Android can briefly have no idle window during startup.


def wait(text, timeout=60):
    end = time.time() + timeout
    while time.time() < end:
        for node in nodes():
            if text.lower() in (node.get('text', '') + ' ' + node.get('content-desc', '')).lower():
                return node
        time.sleep(1)
    (out / 'failure.xml').write_bytes(adb('shell', 'cat', '/sdcard/window.xml'))
    (out / 'failure.png').write_bytes(adb('exec-out', 'screencap', '-p'))
    raise AssertionError('Not found: ' + text)


def check(text, enabled=None):
    global checks
    node = wait(text)
    if enabled is not None:
        assert node.get('enabled') == str(enabled).lower(), (text, node.attrib)
    checks += 1
    return node


def tap(text):
    node = wait(text)
    assert node.get('enabled') == 'true', (text, node.attrib)
    x1, y1, x2, y2 = map(int, re.findall(r'\d+', node.get('bounds')))
    adb('shell', 'input', 'tap', str((x1 + x2) // 2), str((y1 + y2) // 2))
    time.sleep(.5)


def shot(name):
    # Accessibility can update before SurfaceFlinger presents the new screen.
    time.sleep(2)
    current = nodes()
    assert any(n.get('package') == 'host.exp.exponent' for n in current), 'Expo must be foreground for screenshot'
    (out / (name + '.xml')).write_bytes(adb('shell','cat','/sdcard/window.xml'))
    time.sleep(1)
    (out / (name + '.png')).write_bytes(adb('exec-out', 'screencap', '-p'))


def absent(text):
    global checks
    assert not any(text.lower() in (node.get('text','')+' '+node.get('content-desc','')).lower() for node in nodes()), text
    checks += 1

def back():
    adb('shell','input','keyevent','4');time.sleep(1)

def tab(label):
    # Bottom navigation exposes role-qualified labels such as "Preferences, tab".
    candidates = [node for node in nodes() if label.lower() in node.get('content-desc','').lower() and node.get('clickable')=='true']
    assert candidates, ('tab not found',label)
    node = candidates[-1]
    x1,y1,x2,y2 = map(int,re.findall(r'\d+',node.get('bounds')))
    adb('shell','input','tap',str((x1+x2)//2),str((y1+y2)//2));time.sleep(.5)

def open_story(title):
    # A startup tap can be dropped before the emulator finishes rendering.
    # Retry only while the story list remains visible; never tap through details.
    for attempt in range(3):
        tap(title)
        current = nodes()
        if any('The content is loading!' in n.get('text','') for n in current):
            return
        if any('Fixture paragraph' in n.get('text','') for n in current):
            raise AssertionError('Loading state was not observed')
        assert any(title in (n.get('text','')+n.get('content-desc','')) for n in current), 'unexpected screen after story tap'
    raise AssertionError('Story tap did not navigate')

wait('Fixture Campus Discovery',120)
check('Fixture Arts Festival')
shot('news')
open_story('Fixture Campus Discovery')
check('The content is loading!')
check('By Fixture Writer on 2026-03-23')
check('Fixture paragraph one.')
check('Fixture paragraph two.')
check('Read full article here.')
shot('article')
back();check('Fixture Campus Discovery')
open_story('Fixture Arts Festival')
check('The content is loading!')
check('Fixture paragraph two.')
back();check('Fixture Campus Discovery')
# Revisit the first story to require a fresh fetch and fresh fade.
open_story('Fixture Campus Discovery')
check('The content is loading!')
check('Fixture paragraph two.')
tap('Read full article here.')
time.sleep(2)
activities=adb('shell','dumpsys','activity','activities').decode(errors='replace')
(out/'browser-activity.txt').write_text(activities)
assert 'com.android.chrome' in activities or 'com.google.android.apps.chrome' in activities, 'external browser activity'
checks += 1
back()
# Browser launch is verified above; release its memory before resuming Expo Go.
adb('shell','am','force-stop','com.android.chrome')
# Resume Expo Go through its existing task.
adb('shell','am','start','-a','android.intent.action.VIEW','-d','exp://127.0.0.1:8081')
check('Fixture paragraph two.')
back();check('Fixture Campus Discovery')
tab('Preferences')
check('Include Campus')
check('Include Science')
check('Include Arts')
assert all(node.get('checked')=='true' for node in nodes() if node.get('class')=='android.widget.Switch'), 'default opt in'
checks += 1
shot('preferences')
tap('Include Campus')
tap('Include Arts')
tab('News')
check('Fixture Science Update')
absent('Fixture Campus Discovery')
absent('Fixture Arts Festival')
shot('filtered')
tab('Preferences');tap('Include Science');tab('News')
check('No articles match your preferences.')
shot('empty')
tab('Preferences');tap('Include Campus');tap('Include Science');tap('Include Arts');tab('News')
check('Fixture Campus Discovery');check('Fixture Arts Festival')
(out/'summary.json').write_text(json.dumps({'marker':'HW8_ANDROID_CHECKS_PASSED','checks':checks,'runtime':'Android API35 / Expo Go54','api':'explicit fixture','real_api':'NOT VERIFIED','canvas_kaltura':'NOT SUBMITTED'},indent=2))
print('HW8_ANDROID_CHECKS_PASSED',checks)
