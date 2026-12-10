import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { Animated, Linking, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import CS571 from '@cs571/mobile-client';

export default function BadgerArticleScreen({ route }) {
  const [article, setArticle] = useState(null);
  const [error, setError] = useState('');
  const opacity = useRef(new Animated.Value(0)).current;
  const id = route.params.fullArticleId;
  useFocusEffect(useCallback(() => {
    let active = true;
    let animation;
    setArticle(null); setError(''); opacity.setValue(0);
    fetch(`https://cs571api.cs.wisc.edu/rest/s26/hw8/article?id=${encodeURIComponent(id)}`, {
      headers: { 'X-CS571-ID': CS571.getBadgerId() }
    }).then(response => {
      if (!response.ok) throw new Error('Unable to load this article.');
      return response.json();
    }).then(data => {
      if (!active) return;
      setArticle(data);
      animation = Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true });
      animation.start();
    }).catch(error => { if (active) setError(error.message); });
    return () => { active = false; animation?.stop(); };
  }, [id, opacity]));
  return <ScrollView contentContainerStyle={styles.page}>
    {error ? <Text accessibilityRole="alert">{error}</Text> : !article ? <Text>The content is loading!</Text> :
      <Animated.View style={{ opacity }}>
        <Text accessibilityRole="header" style={styles.title}>{article.title}</Text>
        <Text style={styles.byline}>By {article.author} on {article.posted}</Text>
        {article.body.map((paragraph, index) => <Text key={index} style={styles.paragraph}>{paragraph}</Text>)}
        <Pressable accessibilityRole="link" onPress={() => Linking.openURL(article.url).catch(() => setError('Unable to open this article link.'))}>
          <Text style={styles.link}>Read full article here.</Text>
        </Pressable>
      </Animated.View>}
  </ScrollView>;
}
const styles = StyleSheet.create({ page: { padding: 20 }, title: { fontSize: 24, marginBottom: 12 }, byline: { marginBottom: 20 }, paragraph: { fontSize: 17, lineHeight: 25, marginBottom: 16 }, link: { color: '#175ea8', textDecorationLine: 'underline', fontSize: 17 } });
