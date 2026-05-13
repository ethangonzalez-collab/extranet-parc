import { initializeApp } from "firebase/app";
import { getDatabase, ref, onValue, set } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyCoaV7NQdmO3lNWQABIFHXfF4hR6CATpyI",
  authDomain: "extranet-parc.firebaseapp.com",
  databaseURL: "https://extranet-parc-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "extranet-parc",
  storageBucket: "extranet-parc.firebasestorage.app",
  messagingSenderId: "666030272702",
  appId: "1:666030272702:web:0858e8a1872d3a32e82eef",
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// ─── Helpers ───
export function listenData(path, callback) {
  const r = ref(db, path);
  return onValue(r, (snap) => {
    callback(snap.val());
  });
}

export function writeData(path, data) {
  const r = ref(db, path);
  return set(r, data);
}
