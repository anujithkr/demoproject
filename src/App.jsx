import { useEffect, useState, useRef } from "react";
import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  limit,
  startAfter,
  serverTimestamp,
  doc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "./firebase";
import toast, { Toaster } from "react-hot-toast";

const PAGE_SIZE = 12;
const NAVBAR_HEIGHT = 80;

function App() {
  const [isOpen, setIsOpen] = useState(false);
  const [users, setUsers] = useState([]);
  const [lastDoc, setLastDoc] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [deleteId, setDeleteId] = useState(null); // 👈 NEW

  const tableRef = useRef(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  });

  /* ================= FETCH USERS ================= */

  const fetchUsers = async () => {
    const q = query(
      collection(db, "users"),
      orderBy("createdAt", "desc"),
      limit(PAGE_SIZE)
    );

    const snapshot = await getDocs(q);

    const usersData = snapshot.docs.map((snap) => ({
      id: snap.id,
      ...snap.data(),
    }));

    setUsers(usersData);
    setLastDoc(snapshot.docs[snapshot.docs.length - 1] || null);
    setHasMore(snapshot.docs.length === PAGE_SIZE);
  };

  const fetchMoreUsers = async () => {
    if (!lastDoc) return;

    const q = query(
      collection(db, "users"),
      orderBy("createdAt", "desc"),
      startAfter(lastDoc),
      limit(PAGE_SIZE)
    );

    const snapshot = await getDocs(q);

    const moreUsers = snapshot.docs.map((snap) => ({
      id: snap.id,
      ...snap.data(),
    }));

    setUsers((prev) => [...prev, ...moreUsers]);
    setLastDoc(snapshot.docs[snapshot.docs.length - 1] || null);
    setHasMore(snapshot.docs.length === PAGE_SIZE);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  /* ================= FORM ================= */

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  /* ================= ADD USER ================= */

  const handleSubmit = async (e) => {
    e.preventDefault();

    const toastId = toast.loading("Adding user...");

    try {
      await addDoc(collection(db, "users"), {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        createdAt: serverTimestamp(),
      });

      toast.success("User added successfully", { id: toastId });
      setFormData({ name: "", email: "", phone: "" });
      setIsOpen(false);
      fetchUsers();
    } catch {
      toast.error("Failed to add user", { id: toastId });
    }
  };

  /* ================= DELETE USER ================= */

  const handleDelete = async () => {
    const toastId = toast.loading("Deleting user...");

    try {
      await deleteDoc(doc(db, "users", deleteId));
      toast.success("User deleted", { id: toastId });
      setDeleteId(null);
      fetchUsers();
    } catch {
      toast.error("Delete failed", { id: toastId });
    }
  };

  /* ================= VIEW MORE ================= */

  const handleViewMore = async () => {
    toast("Loading more users...");
    await fetchMoreUsers();

    setTimeout(() => {
      const y =
        tableRef.current.getBoundingClientRect().top +
        window.scrollY -
        NAVBAR_HEIGHT;
      window.scrollTo({ top: y, behavior: "smooth" });
    }, 100);
  };

  /* ================= UI ================= */

  return (
    <div className="min-h-screen bg-gray-50">
      {/* TOASTER */}
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#111827",
            color: "#fff",
            borderRadius: "10px",
          },
        }}
      />

      {/* NAVBAR */}
      <div className="sticky top-0 z-40 bg-white shadow px-6 py-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Users List</h1>
        <button
          onClick={() => setIsOpen(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Add
        </button>
      </div>

      {/* CONTENT */}
      <div className="p-6">
        <div ref={tableRef} className="bg-white shadow rounded-lg">
          <table className="w-full border-collapse">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3 border text-left">Name</th>
                <th className="p-3 border text-left">Email</th>
                <th className="p-3 border text-left">Phone</th>
                <th className="p-3 border text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-4 text-center text-gray-500">
                    No data found
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="p-3 border">{user.name}</td>
                    <td className="p-3 border">{user.email}</td>
                    <td className="p-3 border">{user.phone}</td>
                    <td className="p-3 border">
                      <button
                        onClick={() => setDeleteId(user.id)}
                        className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {hasMore && (
          <div className="flex justify-center mt-6">
            <button
              onClick={handleViewMore}
              className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              View More
            </button>
          </div>
        )}
      </div>

      {/* ADD USER MODAL */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white p-6 rounded-xl w-full max-w-md relative">
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-3 right-3 text-xl"
            >
              ✕
            </button>

            <h2 className="text-xl font-semibold mb-4">Add User</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Name"
                className="w-full border p-2 rounded"
                required
              />
              <input
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Email"
                className="w-full border p-2 rounded"
                required
              />
              <input
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Phone"
                className="w-full border p-2 rounded"
                required
              />

              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
              >
                Submit
              </button>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRM MODAL */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white p-6 rounded-xl w-full max-w-sm">
            <h2 className="text-lg font-semibold mb-4">
              Confirm Delete
            </h2>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this user?
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 border rounded"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
