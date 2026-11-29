/// <reference types="nativewind/types" />

// SDK 58's react-native-css-interop no longer ships a '*.css' module
// declaration, which made `import '../global.css'` fail type-checking
// (TS2882). Metro handles the actual CSS import at bundle time.
declare module '*.css';
