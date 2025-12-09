import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Image, TextInput, TouchableOpacity, FlatList, Dimensions, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import DateTimePicker from '@react-native-community/datetimepicker';

// FIREBASE
import { db } from './firebase';
import { collection, addDoc, deleteDoc, doc, updateDoc, getDocs } from "firebase/firestore";

const { width } = Dimensions.get('window');

export default function LibraryRedesign() {
  const [books, setBooks] = useState([]);
  const [newTitle, setNewTitle] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [borrowerName, setBorrowerName] = useState('');
  const [borrowDate, setBorrowDate] = useState(new Date());
  const [returnDate, setReturnDate] = useState(new Date());
  const [showBorrowPicker, setShowBorrowPicker] = useState(false);
  const [showReturnPicker, setShowReturnPicker] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [showBorrowedOnly, setShowBorrowedOnly] = useState(true);

  useEffect(() => { loadBooks(); }, []);

  const loadBooks = async () => {
    try {
      const snapshot = await getDocs(collection(db, "books"));
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setBooks(list);
    } catch (error) {
      console.log("Error loading books:", error);
    }
  };

  const addOrUpdateBook = async () => {
    if (!newTitle || !newAuthor) return Alert.alert('Error', 'Please fill in all fields');

    try {
      const bookData = {
        title: newTitle,
        author: newAuthor,
        borrowerName,
        borrowDate: borrowDate.toISOString(),
        returnDate: returnDate.toISOString(),
        cover: `https://picsum.photos/200/300?random=${Math.random() * 100}`,
        isBorrowed: borrowerName ? true : false
      };

      if (selectedId) {
        await updateDoc(doc(db, "books", selectedId), bookData);
        setSelectedId(null);
      } else {
        await addDoc(collection(db, "books"), bookData);
      }

      setNewTitle('');
      setNewAuthor('');
      setBorrowerName('');
      loadBooks();
    } catch (error) {
      console.log("Error saving book:", error);
    }
  };

  const editBook = (book) => {
    setSelectedId(book.id);
    setNewTitle(book.title);
    setNewAuthor(book.author);
    setBorrowerName(book.borrowerName || '');
    setBorrowDate(book.borrowDate ? new Date(book.borrowDate) : new Date());
    setReturnDate(book.returnDate ? new Date(book.returnDate) : new Date());
  };

  const deleteBook = async (id) => {
    try {
      await deleteDoc(doc(db, "books", id));
      loadBooks();
    } catch (error) {
      console.log("Delete error:", error);
    }
  };

  const borrowBook = async (id) => {
    try {
      await updateDoc(doc(db, "books", id), { isBorrowed: true });
      loadBooks();
    } catch (error) {
      console.log("Borrow error:", error);
    }
  };

  const returnBook = async (id) => {
    try {
      await updateDoc(doc(db, "books", id), { isBorrowed: false });
      loadBooks();
    } catch (error) {
      console.log("Return error:", error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient colors={["#12002F", "#1C024A"]} style={styles.header}>
        <Text style={styles.title}>BookLend</Text>
        <Text style={styles.subtitle}>Manage and track borrowed books.</Text>
      </LinearGradient>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity onPress={() => setShowBorrowedOnly(false)} style={[styles.tabBtn, { backgroundColor: showBorrowedOnly ? '#ddd' : '#6A3DF2' }]}>
          <Text style={styles.tabText}>All Books</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setShowBorrowedOnly(true)} style={[styles.tabBtn, { backgroundColor: showBorrowedOnly ? '#6A3DF2' : '#ddd' }]}>
          <Text style={styles.tabText}>Borrowed Books</Text>
        </TouchableOpacity>
      </View>

      {/* Form */}
      <View style={styles.formBox}>
        <TextInput value={newTitle} onChangeText={setNewTitle} placeholder="Book Title" placeholderTextColor="#aaa" style={styles.inputBox} />
        <TextInput value={newAuthor} onChangeText={setNewAuthor} placeholder="Author" placeholderTextColor="#aaa" style={styles.inputBox} />
        <TextInput value={borrowerName} onChangeText={setBorrowerName} placeholder="Borrower's Name" placeholderTextColor="#aaa" style={styles.inputBox} />

        <TouchableOpacity style={styles.dateBtn} onPress={() => setShowBorrowPicker(true)}>
          <Text style={styles.dateBtnText}>Borrow Date: {borrowDate.toDateString()}</Text>
        </TouchableOpacity>
        {showBorrowPicker && (
          <DateTimePicker value={borrowDate} mode="date" display="default" onChange={(event, selectedDate) => {
            setShowBorrowPicker(false);
            if (selectedDate) setBorrowDate(selectedDate);
          }} />
        )}

        <TouchableOpacity style={styles.dateBtn} onPress={() => setShowReturnPicker(true)}>
          <Text style={styles.dateBtnText}>Return Date: {returnDate.toDateString()}</Text>
        </TouchableOpacity>
        {showReturnPicker && (
          <DateTimePicker value={returnDate} mode="date" display="default" onChange={(event, selectedDate) => {
            setShowReturnPicker(false);
            if (selectedDate) setReturnDate(selectedDate);
          }} />
        )}

        <TouchableOpacity style={styles.addBtn} onPress={addOrUpdateBook}>
          <Text style={styles.addBtnText}>{selectedId ? 'Update Book' : 'Add Book'}</Text>
        </TouchableOpacity>
      </View>

      {/* Book List */}
      <View style={styles.sheet}>
        <FlatList
          data={showBorrowedOnly ? books.filter(b => b.isBorrowed) : books}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.bookRow}>
              <Image source={{ uri: item.cover }} style={styles.bookCover} />
              <View style={{ flex: 1 }}>
                <Text style={styles.bookTitle}>{item.title}</Text>
                <Text style={styles.author}>{item.author}</Text>
                {item.borrowerName ? <Text>Borrower: {item.borrowerName}</Text> : null}
                {item.borrowDate ? <Text>Borrowed: {new Date(item.borrowDate).toDateString()}</Text> : null}
                {item.returnDate ? <Text>Return: {new Date(item.returnDate).toDateString()}</Text> : null}
              </View>

              {item.isBorrowed ? (
                <TouchableOpacity onPress={() => returnBook(item.id)} style={[styles.borrowBtn, { backgroundColor: '#00C851' }]}>
                  <Text style={styles.btnText}>Return</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity onPress={() => borrowBook(item.id)} style={[styles.borrowBtn, { backgroundColor: '#ffbb33' }]}>
                  <Text style={styles.btnText}>Borrow</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity onPress={() => editBook(item)} style={[styles.borrowBtn, { backgroundColor: '#3A7AFE' }]}>
                <Text style={styles.btnText}>Edit</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => deleteBook(item.id)} style={[styles.borrowBtn, { backgroundColor: '#FF4C4C' }]}>
                <Text style={styles.btnText}>X</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#12002F' },
  header: { paddingTop: 50, paddingHorizontal: 20, paddingBottom: 30 },
  title: { color: '#fff', fontSize: 32, fontWeight: '700' },
  subtitle: { color: '#ddd', marginTop: 6, fontSize: 14 },
  tabContainer: { flexDirection: 'row', justifyContent: 'center', marginVertical: 10 },
  tabBtn: { padding: 10, marginHorizontal: 5, borderRadius: 10 },
  tabText: { color: '#fff', fontWeight: '700' },
  formBox: { backgroundColor: '#1F0A3F', padding: 16, borderRadius: 16, margin: 16 },
  inputBox: { backgroundColor: '#2b1551', padding: 12, borderRadius: 10, marginBottom: 10, color: '#fff' },
  dateBtn: { backgroundColor: '#341B63', padding: 12, borderRadius: 10, marginBottom: 10 },
  dateBtnText: { color: '#fff' },
  addBtn: { backgroundColor: '#6A3DF2', paddingVertical: 12, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  addBtnText: { color: '#fff', fontWeight: '700' },
  sheet: { flex: 1, backgroundColor: '#fff', borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 20 },
  bookRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, backgroundColor: '#F5F4FF', padding: 10, borderRadius: 12 },
  bookCover: { width: 60, height: 80, borderRadius: 8, marginRight: 10 },
  bookTitle: { fontWeight: '700', fontSize: 15, color: '#000' },
  author: { fontSize: 12, color: '#555' },
  borrowBtn: { padding: 8, borderRadius: 8, marginLeft: 8 },
  btnText: { color: '#fff', fontWeight: '600' }
});