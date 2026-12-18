const firebaseConfig = {
    apiKey:"AIzaSyBrRb1z7nKm0KvFvS9MGWaw8-sObbUNtJc",
    authDomain: "harshiv-ai-studio.firebaseapp.com",
    projectId: "harshiv-ai-studio",
    storageBucket:"harshiv-ai-studio.firebasestorage.app",
    messagingSenderId: "300704635621",  
    appId: "1:300704635621:web:4a83dca1b128a39397120c",
};

firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.firestore();
