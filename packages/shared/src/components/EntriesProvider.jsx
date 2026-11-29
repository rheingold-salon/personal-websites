import { createContext, useContext } from 'react';

const EntriesContext = createContext([]);

export const EntriesProvider = ({ entries, children }) => (
    <EntriesContext.Provider value={entries}>{children}</EntriesContext.Provider>
);

export const useEntries = () => useContext(EntriesContext);
