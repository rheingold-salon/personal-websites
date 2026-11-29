import { createContext, useContext } from 'react';

const HttpStatusContext = createContext(null);

export const HttpStatusProvider = ({ value, children }) => (
    <HttpStatusContext.Provider value={value}>{children}</HttpStatusContext.Provider>
);

export const useHttpStatus = (status) => {
    const response = useContext(HttpStatusContext);
    if (response) response.status = status;
};
