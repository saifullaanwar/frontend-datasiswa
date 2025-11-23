// file: frontend/src/App.jsx

import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css'; // Asumsi Anda punya App.css untuk styling dasar

const API_URL = 'http://localhost:5000/siswa';

function App() {
  const [siswaList, setSiswaList] = useState([]);
  const [formData, setFormData] = useState({
    kode_siswa: '',
    nama_siswa: '',
    alamat_siswa: '',
    tanggal_lahir: '', // Format YYYY-MM-DD
    jurusan_siswa: '',
  });
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState(null);

  // --- READ (Mengambil Data Siswa) ---
  useEffect(() => {
    fetchSiswa();
  }, []);

  const fetchSiswa = async () => {
    try {
      const response = await axios.get(API_URL);
      setSiswaList(response.data);
      setError(null);
    } catch (err) {
      setError('Gagal mengambil data dari server.');
      console.error(err);
    }
  };

  // --- Handle Form Input ---
  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // --- CREATE dan UPDATE (Submit Form) ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Cek kelengkapan data wajib
    if (!formData.kode_siswa || !formData.nama_siswa || !formData.tanggal_lahir || !formData.jurusan_siswa) {
      setError('Kode, Nama, Tanggal Lahir, dan Jurusan wajib diisi!');
      return;
    }

    try {
      if (isEditing) {
        // UPDATE (PUT/PATCH)
        await axios.put(`${API_URL}/${formData.kode_siswa}`, formData);
        alert('Data siswa berhasil diupdate!');
      } else {
        // CREATE (POST)
        await axios.post(API_URL, formData);
        alert('Data siswa berhasil ditambahkan!');
      }

      // Reset form dan refresh data
      setFormData({
        kode_siswa: '',
        nama_siswa: '',
        alamat_siswa: '',
        tanggal_lahir: '',
        jurusan_siswa: '',
      });
      setIsEditing(false);
      fetchSiswa();
    } catch (err) {
      const msg = err.response?.data?.message || 'Terjadi kesalahan saat menyimpan data.';
      setError(msg);
      console.error(err);
    }
  };

  // --- EDIT (Mengisi form untuk Update) ---
  const handleEdit = (siswa) => {
    setIsEditing(true);
    // Format tanggal untuk input type="date"
    const formattedDate = new Date(siswa.tanggal_lahir).toISOString().split('T')[0];
    setFormData({ 
        ...siswa, 
        tanggal_lahir: formattedDate 
    });
  };

  // --- DELETE (Menghapus Data) ---
  const handleDelete = async (kode) => {
    if (!window.confirm(`Yakin ingin menghapus data siswa dengan kode ${kode}?`)) return;

    try {
      await axios.delete(`${API_URL}/${kode}`);
      alert('Data siswa berhasil dihapus!');
      fetchSiswa(); // Refresh data
    } catch (err) {
      const msg = err.response?.data?.message || 'Gagal menghapus data.';
      setError(msg);
      console.error(err);
    }
  };

  // Utility function untuk format tanggal tampil
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  return (
    <div className="container">
      <h1>Data Siswa </h1>
      
      {error && <div className="error-message">Error: {error}</div>}

      {/* --- Form Tambah/Edit --- */}
      <div className="form-section">
        <h2>{isEditing ? 'Edit Data Siswa' : 'Tambah Data Siswa Baru'}</h2>
        <form onSubmit={handleSubmit}>
          <input
            name="kode_siswa"
            type="text"
            placeholder="Kode Siswa (contoh: K001)"
            value={formData.kode_siswa}
            onChange={handleInputChange}
            disabled={isEditing}
          />
          <input
            name="nama_siswa"
            type="text"
            placeholder="Nama Siswa"
            value={formData.nama_siswa}
            onChange={handleInputChange}
          />
          <input
            name="alamat_siswa"
            type="text"
            placeholder="Alamat Siswa"
            value={formData.alamat_siswa || ''}
            onChange={handleInputChange}
          />
          <input
            name="tanggal_lahir"
            type="date"
            value={formData.tanggal_lahir}
            onChange={handleInputChange}
          />
          <input
            name="jurusan_siswa"
            type="text"
            placeholder="Jurusan Siswa (contoh: RPL)"
            value={formData.jurusan_siswa}
            onChange={handleInputChange}
          />
          <button type="submit">{isEditing ? 'Update Data' : 'Simpan Data'}</button>
          {isEditing && (
            <button type="button" onClick={() => {
                setIsEditing(false);
                setFormData({
                    kode_siswa: '',
                    nama_siswa: '',
                    alamat_siswa: '',
                    tanggal_lahir: '',
                    jurusan_siswa: '',
                });
            }} className="cancel-btn">
              Batal Edit
            </button>
          )}
        </form>
      </div>

      {/* --- Tabel Data Siswa (READ) --- */}
      <div className="table-section">
        <h2>Daftar Data Siswa</h2>
        <table>
          <thead>
            <tr>
              <th>Kode</th>
              <th>Nama</th>
              <th>Alamat</th>
              <th>Tanggal Lahir</th>
              <th>Jurusan</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {siswaList.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center' }}>Tidak ada data siswa.</td>
              </tr>
            ) : (
              siswaList.map((siswa) => (
                <tr key={siswa.kode_siswa}>
                  <td>{siswa.kode_siswa}</td>
                  <td>{siswa.nama_siswa}</td>
                  <td>{siswa.alamat_siswa || '-'}</td>
                  <td>{formatDate(siswa.tanggal_lahir)}</td>
                  <td>{siswa.jurusan_siswa}</td>
                  <td>
                    <button onClick={() => handleEdit(siswa)} className="edit-btn">Edit</button>
                    <button onClick={() => handleDelete(siswa.kode_siswa)} className="delete-btn">Hapus</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;