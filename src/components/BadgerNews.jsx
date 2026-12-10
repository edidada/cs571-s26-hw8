import { NavigationContainer } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import BadgerTabs from './navigation/BadgerTabs';
import BadgerNewsContext from './BadgerNewsContext';
import CS571 from '@cs571/mobile-client';

export default function BadgerNews() {
  const [prefs, setPrefs] = useState({});
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    fetch('https://cs571api.cs.wisc.edu/rest/s26/hw8/articles', {
      headers: { 'X-CS571-ID': CS571.getBadgerId() }
    }).then(response => {
      if (!response.ok) throw new Error('Unable to load news.');
      return response.json();
    }).then(data => { if (active) setArticles(data); })
      .catch(error => { if (active) setError(error.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const tags = [...new Set(articles.flatMap(article => article.tags))];
  return <BadgerNewsContext.Provider value={{ prefs, setPrefs, articles, tags, loading, error }}>
    <NavigationContainer><BadgerTabs /></NavigationContainer>
  </BadgerNewsContext.Provider>;
}
