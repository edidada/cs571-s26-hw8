from pathlib import Path
import re,json
text=Path('output/android/logcat.txt').read_text(errors='replace')
starts=[line for line in text.splitlines() if 'HW8_FADE_START' in line and '700' in line]
ends=[line for line in text.splitlines() if 'HW8_FADE_END' in line and 'true' in line]
assert len(starts)>=3 and len(ends)>=3,(len(starts),len(ends))
assert 'HW8_OPEN_URL' in text and 'https://example.com/hw8-fixture-detail-a' in text
assert 'article?id=detail-a' in text and 'article?id=detail-b' in text
assert 'article?id=summary-' not in text
Path('output/android/events.json').write_text(json.dumps({'fade_starts':len(starts),'fade_completions':len(ends),'fullArticleId':True,'external_link_invocation':True},indent=2))
print('HW8_ANIMATION_AND_LINK_EVENTS_PASSED')
