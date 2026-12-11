// Explicit fixtures and instrumentation used only by the emulator entry.
import { registerRootComponent } from 'expo';
import { Animated, Linking } from 'react-native';
import App from '../App';
const articles = [
 {id:'summary-a',fullArticleId:'detail-a',title:'Fixture Campus Discovery',img:'rovers.jpg',tags:['Campus','Science']},
 {id:'summary-b',fullArticleId:'detail-b',title:'Fixture Arts Festival',img:'rovers.jpg',tags:['Arts']},
 {id:'summary-c',fullArticleId:'detail-c',title:'Fixture Science Update',img:'rovers.jpg',tags:['Science']}
];
const realFetch = global.fetch;
global.fetch = async (url, options) => {
 if (String(url).startsWith('https://cs571api.cs.wisc.edu/rest/s26/hw8/')) {
  if (!options.headers['X-CS571-ID']) throw new Error('Missing API identity');
  console.log('HW8_FETCH',url);
  if (url.endsWith('/articles')) return {ok:true,json:async()=>articles};
  const id = decodeURIComponent(url.split('id=')[1]);
  const summary = articles.find(article=>article.fullArticleId===id);
  if (!summary) throw new Error('Wrong detail id: '+id);
  await new Promise(resolve=>setTimeout(resolve,10000));
  return {ok:true,json:async()=>({...summary,author:'Fixture Writer',posted:'2026-03-23',body:['Fixture paragraph one.','Fixture paragraph two.'],url:'https://example.com/hw8-fixture-'+id})};
 }
 return realFetch(url,options);
};
const realTiming = Animated.timing;
Animated.timing = (value, config) => {
 const animation = realTiming(value,config);
 return {...animation,start:callback=>{if(config.duration===700) console.log('HW8_FADE_START',JSON.stringify(config));animation.start(result=>{if(config.duration===700) console.log('HW8_FADE_END',JSON.stringify(result));callback?.(result);});}};
};
const realOpenURL=Linking.openURL;
Linking.openURL=url=>{console.log('HW8_OPEN_URL',url);return realOpenURL.call(Linking,url);};
registerRootComponent(App);
