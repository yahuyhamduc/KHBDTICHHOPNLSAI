export const FormData = typeof window !== 'undefined' ? window.FormData : class {};
export const Headers = typeof window !== 'undefined' ? window.Headers : class {};
export const Request = typeof window !== 'undefined' ? window.Request : class {};
export const Response = typeof window !== 'undefined' ? window.Response : class {};
export const fetch = typeof window !== 'undefined' ? window.fetch.bind(window) : () => {};
export const formDataToBlob = () => {};
export default fetch;
