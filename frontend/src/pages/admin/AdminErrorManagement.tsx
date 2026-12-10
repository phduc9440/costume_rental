import { useState, useEffect } from 'react';
import { errorApi } from '../../api/errorApi';
import type { ErrorPenalty, LoiRequest } from '../../types/error';
import { formatVND } from '../../utils/format';
import './AdminLayout.css';

export default function AdminErrorManagement() {
  const [errors, setErrors] = useState<ErrorPenalty[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingError, setEditingError] = useState<ErrorPenalty | null>(null);
  const [formData, setFormData] = useState<LoiRequest>({ tenLoi: '', mucPhat: 0 });
  const [message, setMessage] = useState({ text: '', type: '' });

  const fetchErrors = async (keyword = '') => {
    try {
      setLoading(true);
      const response = await errorApi.getAllErrors(keyword);
      setErrors(response.data.result.data);
    } catch (err) {
      console.error('Failed to fetch errors', err);
      setMessage({ text: 'Không thể tải danh sách lỗi hỏng phạt', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchErrors();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchErrors(searchTerm);
  };

  const openAddModal = () => {
    setEditingError(null);
    setFormData({ tenLoi: '', mucPhat: 0 });
    setIsModalOpen(true);
  };

  const openEditModal = (error: ErrorPenalty) => {
    setEditingError(error);
    setFormData({ tenLoi: error.tenLoi, mucPhat: error.mucPhat });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa lỗi hỏng phạt này?')) return;
    try {
      await errorApi.deleteError(id);
      setMessage({ text: 'Xóa thành công', type: 'success' });
      fetchErrors(searchTerm);
    } catch (err) {
      console.error('Delete failed', err);
      setMessage({ text: 'Xóa thất bại', type: 'error' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingError) {
        await errorApi.updateError(editingError.id, formData);
        setMessage({ text: 'Cập nhật thành công', type: 'success' });
      } else {
        await errorApi.createError(formData);
        setMessage({ text: 'Thêm mới thành công', type: 'success' });
      }
      setIsModalOpen(false);
      fetchErrors(searchTerm);
    } catch (err) {
      console.error('Submit failed', err);
      setMessage({ text: 'Lưu thất bại', type: 'error' });
    }
  };

  return (
    <div className="dashboard-container" style={{ animation: 'fadeIn 0.5s ease-out' }}>
      <div className="dashboard-header">
        <div>
          <h2 className="page-title">Quản lý lỗi hỏng &amp; phạt</h2>
          <p className="page-sub">Quản lý các loại lỗi hỏng và mức phạt tương ứng.</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal} style={{ width: 'auto' }}>
          + Thêm lỗi mới
        </button>
      </div>

      {message.text && (
        <div className={message.type === 'success' ? 'success-message' : 'error-message'}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSearch} className="costume-toolbar">
        <input
          type="text"
          className="form-control"
          placeholder="🔍  Tìm kiếm lỗi hỏng..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button type="submit" className="btn outline" style={{ width: 'auto' }}>Tìm kiếm</button>
      </form>

      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div className="empty-state">
            <div className="loading-spinner"></div>
          </div>
        ) : errors.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">⚖️</div>
            <p>Không có dữ liệu lỗi hỏng phạt.</p>
          </div>
        ) : (
          <table className="mr-table">
            <thead>
              <tr>
                <th>Tên lỗi</th>
                <th style={{ textAlign: 'right' }}>Mức phạt</th>
                <th style={{ textAlign: 'right' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {errors.map((error) => (
                <tr key={error.id} className="mr-table-row">
                  <td style={{ fontWeight: 600 }}>{error.tenLoi}</td>
                  <td style={{ textAlign: 'right', color: 'var(--primary-color)', fontWeight: 700 }}>
                    {formatVND(error.mucPhat)}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                      <button className="mr-action-btn detail" onClick={() => openEditModal(error)}>
                        Sửa
                      </button>
                      <button className="mr-action-btn danger" onClick={() => handleDelete(error.id)}>
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {isModalOpen && (
        <div className="modal-backdrop modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="glass-panel modal-panel" onClick={(e) => e.stopPropagation()}>
            <button className="mr-close-btn" onClick={() => setIsModalOpen(false)} aria-label="Đóng">×</button>
            <h2 className="modal-title">{editingError ? 'Sửa lỗi hỏng phạt' : 'Thêm lỗi hỏng phạt mới'}</h2>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Tên lỗi hỏng</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={formData.tenLoi}
                  onChange={(e) => setFormData({ ...formData, tenLoi: e.target.value })}
                  placeholder="Ví dụ: Rách vải, Mất phụ kiện..."
                />
              </div>
              <div className="form-group">
                <label>Mức phạt (VNĐ)</label>
                <input
                  type="number"
                  className="form-control"
                  required
                  min="0"
                  value={formData.mucPhat}
                  onChange={(e) => setFormData({ ...formData, mucPhat: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn outline" onClick={() => setIsModalOpen(false)}>Hủy</button>
                <button type="submit" className="btn btn-primary">Lưu</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
