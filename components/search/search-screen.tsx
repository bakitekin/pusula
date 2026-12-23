import { Stack, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import type { SearchBarCommands } from 'react-native-screens';

import { DemoNotice } from '@/components/ui';
import { colors, spacing } from '@/lib/theme';

import { ClassFilter } from './class-filter';
import { addRecentSearch } from './recent-searches';
import { searchAssets, type SearchFilter } from './search-match';
import { ClassBrowse, SearchResults } from './search-results';
import { SearchSuggestions } from './search-suggestions';

/**
 * Ara: the native header search bar (on iOS 26 it joins the tab bar, since the
 * tab has `role="search"`), a class filter that is independent of the text,
 * suggestions before typing, and results grouped by class.
 */
export const SearchScreen = () => {
  const searchBar = useRef<SearchBarCommands>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<SearchFilter>('all');

  const outcome = searchAssets(query, filter);

  // The native field doesn't report programmatic changes (setText/clearText
  // never fire onChangeText), so every change made from here updates both.
  const applyQuery = (term: string) => {
    searchBar.current?.setText(term);
    setQuery(term);
  };
  const clearQuery = () => {
    searchBar.current?.clearText();
    setQuery('');
  };

  // Remember a search that found something once the user leaves the screen
  // with it — typically by opening one of the results.
  const pending = useRef('');
  useEffect(() => {
    pending.current = outcome.hasQuery && outcome.count > 0 ? query.trim() : '';
  }, [outcome.hasQuery, outcome.count, query]);
  useFocusEffect(
    useCallback(
      () => () => {
        if (pending.current) addRecentSearch(pending.current);
      },
      [],
    ),
  );

  return (
    <>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        style={styles.screen}
        contentContainerStyle={styles.content}>
        <ClassFilter value={filter} onChange={setFilter} />
        <DemoNotice />
        {outcome.hasQuery ? (
          <SearchResults
            query={query}
            filter={filter}
            outcome={outcome}
            onClearQuery={clearQuery}
            onClearFilter={() => setFilter('all')}
            onPickTerm={applyQuery}
          />
        ) : filter === 'all' ? (
          <SearchSuggestions onPickTerm={applyQuery} onPickClass={setFilter} />
        ) : (
          <ClassBrowse assetClass={filter} />
        )}
      </ScrollView>

      <Stack.SearchBar
        ref={searchBar}
        placeholder="Varlık veya sembol ara"
        autoCapitalize="none"
        hideWhenScrolling={false}
        obscureBackground={false}
        tintColor={colors.accent}
        textColor={colors.textPrimary}
        onChangeText={(e) => setQuery(e.nativeEvent.text)}
        onSearchButtonPress={(e) => {
          // "Ara" on the keyboard: lower it so every result is visible, and
          // keep the term only if it finds something in any class.
          searchBar.current?.blur();
          if (searchAssets(e.nativeEvent.text, 'all').count > 0) addRecentSearch(e.nativeEvent.text);
        }}
        onCancelButtonPress={() => setQuery('')}
      />
    </>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: spacing.xl },
});
