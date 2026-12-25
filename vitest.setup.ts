import "@testing-library/jest-dom/vitest";
import "fake-indexeddb/auto"; // jsdom has no IndexedDB; idb-keyval (test session cache) needs one
