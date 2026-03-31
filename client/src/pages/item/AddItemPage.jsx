import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Navbar from '../../components/layout/Navbar';
import BottomNav from '../../components/layout/BottomNav';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import itemService from '../../services/item.service';
import { campusOptions } from '../../utils/formatters';

const AddItemPage = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    title: '',
    description: '',
    categoryId: '',
    condition: '',
    type: '',
    buyPrice: '',
    rentPrice: '',
    rentUnit: '',
    quantity: '1',
    campusLocation: '',
  });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await itemService.getCategories();
        setCategories(res.data.data || []);
      } catch {
        toast.error('Failed to load categories');
      }
    };
    fetchCategories();
  }, []);

  const set = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (images.length + files.length > 5) {
      toast.error('Maximum 5 images allowed');
      return;
    }
    setImages((prev) => [...prev, ...files]);
    const newPreviews = files.map((f) => URL.createObjectURL(f));
    setPreviews((prev) => [...prev, ...newPreviews]);
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.description.trim()) errs.description = 'Description is required';
    if (!form.categoryId) errs.categoryId = 'Category is required';
    if (!form.condition) errs.condition = 'Condition is required';
    if (!form.type) errs.type = 'Type is required';
    if (!form.campusLocation) errs.campusLocation = 'Campus location is required';
    if (images.length === 0) errs.images = 'At least one image is required';

    if ((form.type === 'BUY' || form.type === 'BOTH') && !form.buyPrice) {
      errs.buyPrice = 'Buy price is required';
    }
    if ((form.type === 'RENT' || form.type === 'BOTH') && !form.rentPrice) {
      errs.rentPrice = 'Rent price is required';
    }
    if ((form.type === 'RENT' || form.type === 'BOTH') && !form.rentUnit) {
      errs.rentUnit = 'Rent unit is required';
    }

    return errs;
  };

  const handleSubmit = async () => {
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      toast.error('Please fix the errors above');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('description', form.description);
      formData.append('categoryId', form.categoryId);
      formData.append('condition', form.condition);
      formData.append('type', form.type);
      formData.append('quantity', form.quantity);
      formData.append('campusLocation', form.campusLocation);

      if (form.buyPrice) formData.append('buyPrice', form.buyPrice);
      if (form.rentPrice) formData.append('rentPrice', form.rentPrice);
      if (form.rentUnit) formData.append('rentUnit', form.rentUnit);

      images.forEach((img) => formData.append('images', img));

      await itemService.createItem(formData);
      toast.success('Item listed successfully! +10 K-Coins earned');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to list item');
    } finally {
      setLoading(false);
    }
  };

  const showBuyPrice = form.type === 'BUY' || form.type === 'BOTH';
  const showRentPrice = form.type === 'RENT' || form.type === 'BOTH';

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)' }}>
      <Navbar />

      <div
        style={{
          maxWidth: '600px',
          margin: '0 auto',
          padding: '20px 16px 100px',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '24px',
        }}>
          <button
            onClick={() => navigate(-1)}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              padding: 0,
              display: 'flex',
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <h1 style={{
            fontSize: '18px',
            fontWeight: 600,
            color: 'var(--text-primary)',
            margin: 0,
          }}>
            List an Item
          </h1>
        </div>

        <div style={{
          background: 'var(--bg-surface)',
          border: '0.5px solid var(--border)',
          borderRadius: '16px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '18px',
        }}>

          {/* Image Upload */}
          <div>
            <label style={{
              fontSize: '11px',
              color: 'var(--text-muted)',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              display: 'block',
              marginBottom: '8px',
            }}>
              Photos (min 1, max 5) *
            </label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {previews.map((src, i) => (
                <div key={i} style={{ position: 'relative' }}>
                  <img
                    src={src}
                    alt=""
                    style={{
                      width: '80px',
                      height: '80px',
                      objectFit: 'cover',
                      borderRadius: '8px',
                      border: '0.5px solid var(--border)',
                    }}
                  />
                  <button
                    onClick={() => removeImage(i)}
                    style={{
                      position: 'absolute',
                      top: '-6px',
                      right: '-6px',
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      background: '#ef4444',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#fff',
                      fontSize: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
              {images.length < 5 && (
                <label style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: '8px',
                  border: `0.5px dashed ${errors.images ? '#ef4444' : 'var(--border-green)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  background: 'var(--bg-tint)',
                  flexDirection: 'column',
                  gap: '4px',
                  fontSize: '10px',
                  color: 'var(--accent)',
                }}>
                  <span style={{ fontSize: '24px' }}>+</span>
                  Add
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={handleImageChange}
                    style={{ display: 'none' }}
                  />
                </label>
              )}
            </div>
            {errors.images && (
              <p style={{ fontSize: '11px', color: '#ef4444', marginTop: '4px' }}>
                {errors.images}
              </p>
            )}
          </div>

          {/* Title */}
          <Input
            label="Title *"
            placeholder="What are you listing?"
            value={form.title}
            onChange={set('title')}
            error={errors.title}
          />

          {/* Description */}
          <div>
            <label style={{
              fontSize: '11px',
              color: 'var(--text-muted)',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              display: 'block',
              marginBottom: '6px',
            }}>
              Description *
            </label>
            <textarea
              placeholder="Describe your item — condition details, included accessories, etc."
              value={form.description}
              onChange={(e) => {
                setForm((p) => ({ ...p, description: e.target.value }));
                setErrors((p) => ({ ...p, description: '' }));
              }}
              rows={4}
              style={{
                width: '100%',
                padding: '10px 12px',
                background: 'var(--bg-base)',
                border: `0.5px solid ${errors.description ? '#ef4444' : 'var(--border)'}`,
                borderRadius: '8px',
                fontSize: '13px',
                color: 'var(--text-primary)',
                resize: 'vertical',
                outline: 'none',
                fontFamily: 'inherit',
                boxSizing: 'border-box',
              }}
            />
            {errors.description && (
              <p style={{ fontSize: '11px', color: '#ef4444', marginTop: '2px' }}>
                {errors.description}
              </p>
            )}
          </div>

          {/* Category */}
          <div>
            <label style={{
              fontSize: '11px',
              color: 'var(--text-muted)',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              display: 'block',
              marginBottom: '6px',
            }}>
              Category *
            </label>
            <select
              value={form.categoryId}
              onChange={(e) => {
                setForm((p) => ({ ...p, categoryId: e.target.value }));
                setErrors((p) => ({ ...p, categoryId: '' }));
              }}
              style={{
                width: '100%',
                height: '40px',
                padding: '0 12px',
                background: 'var(--bg-base)',
                border: `0.5px solid ${errors.categoryId ? '#ef4444' : 'var(--border)'}`,
                borderRadius: '8px',
                fontSize: '13px',
                color: form.categoryId ? 'var(--text-primary)' : 'var(--text-muted)',
                outline: 'none',
              }}
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.icon} {c.name}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p style={{ fontSize: '11px', color: '#ef4444', marginTop: '2px' }}>
                {errors.categoryId}
              </p>
            )}
          </div>

          {/* Condition */}
          <div>
            <label style={{
              fontSize: '11px',
              color: 'var(--text-muted)',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              display: 'block',
              marginBottom: '8px',
            }}>
              Condition *
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              {[
                { value: 'LIKE_NEW', label: 'Like New' },
                { value: 'GOOD', label: 'Good' },
                { value: 'FAIR', label: 'Fair' },
              ].map((c) => (
                <button
                  key={c.value}
                  onClick={() => {
                    setForm((p) => ({ ...p, condition: c.value }));
                    setErrors((p) => ({ ...p, condition: '' }));
                  }}
                  style={{
                    flex: 1,
                    height: '36px',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: form.condition === c.value ? 500 : 400,
                    cursor: 'pointer',
                    background: form.condition === c.value
                      ? 'var(--accent-light)'
                      : 'transparent',
                    color: form.condition === c.value
                      ? 'var(--accent-dark)'
                      : 'var(--text-muted)',
                    border: form.condition === c.value
                      ? '0.5px solid var(--accent)'
                      : '0.5px solid var(--border)',
                  }}
                >
                  {c.label}
                </button>
              ))}
            </div>
            {errors.condition && (
              <p style={{ fontSize: '11px', color: '#ef4444', marginTop: '4px' }}>
                {errors.condition}
              </p>
            )}
          </div>

          {/* Type */}
          <div>
            <label style={{
              fontSize: '11px',
              color: 'var(--text-muted)',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              display: 'block',
              marginBottom: '8px',
            }}>
              Listing Type *
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              {[
                { value: 'BUY', label: 'Buy Only' },
                { value: 'RENT', label: 'Rent Only' },
                { value: 'BOTH', label: 'Buy + Rent' },
              ].map((t) => (
                <button
                  key={t.value}
                  onClick={() => {
                    setForm((p) => ({ ...p, type: t.value }));
                    setErrors((p) => ({ ...p, type: '' }));
                  }}
                  style={{
                    flex: 1,
                    height: '36px',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: form.type === t.value ? 500 : 400,
                    cursor: 'pointer',
                    background: form.type === t.value
                      ? 'var(--accent-light)'
                      : 'transparent',
                    color: form.type === t.value
                      ? 'var(--accent-dark)'
                      : 'var(--text-muted)',
                    border: form.type === t.value
                      ? '0.5px solid var(--accent)'
                      : '0.5px solid var(--border)',
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
            {errors.type && (
              <p style={{ fontSize: '11px', color: '#ef4444', marginTop: '4px' }}>
                {errors.type}
              </p>
            )}
          </div>

          {/* Buy Price */}
          {showBuyPrice && (
            <Input
              label="Buy Price (₹) *"
              type="number"
              placeholder="Enter selling price"
              value={form.buyPrice}
              onChange={set('buyPrice')}
              error={errors.buyPrice}
            />
          )}

          {/* Rent Price and Unit */}
          {showRentPrice && (
            <div style={{ display: 'flex', gap: '10px' }}>
              <Input
                label="Rent Price (₹) *"
                type="number"
                placeholder="Rent amount"
                value={form.rentPrice}
                onChange={set('rentPrice')}
                error={errors.rentPrice}
                className="flex-1"
              />
              <div style={{ flex: 1 }}>
                <label style={{
                  fontSize: '11px',
                  color: 'var(--text-muted)',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  display: 'block',
                  marginBottom: '6px',
                }}>
                  Per *
                </label>
                <select
                  value={form.rentUnit}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, rentUnit: e.target.value }));
                    setErrors((p) => ({ ...p, rentUnit: '' }));
                  }}
                  style={{
                    width: '100%',
                    height: '40px',
                    padding: '0 12px',
                    background: 'var(--bg-base)',
                    border: `0.5px solid ${errors.rentUnit ? '#ef4444' : 'var(--border)'}`,
                    borderRadius: '8px',
                    fontSize: '13px',
                    color: 'var(--text-primary)',
                    outline: 'none',
                  }}
                >
                  <option value="">Select</option>
                  <option value="PER_DAY">Day</option>
                  <option value="PER_WEEK">Week</option>
                </select>
                {errors.rentUnit && (
                  <p style={{ fontSize: '11px', color: '#ef4444', marginTop: '2px' }}>
                    {errors.rentUnit}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Quantity */}
          <Input
            label="Quantity"
            type="number"
            placeholder="1"
            value={form.quantity}
            onChange={set('quantity')}
            error={errors.quantity}
          />

          {/* Campus Location */}
          <div>
            <label style={{
              fontSize: '11px',
              color: 'var(--text-muted)',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              display: 'block',
              marginBottom: '6px',
            }}>
              Pickup Location *
            </label>
            <select
              value={form.campusLocation}
              onChange={(e) => {
                setForm((p) => ({ ...p, campusLocation: e.target.value }));
                setErrors((p) => ({ ...p, campusLocation: '' }));
              }}
              style={{
                width: '100%',
                height: '40px',
                padding: '0 12px',
                background: 'var(--bg-base)',
                border: `0.5px solid ${errors.campusLocation ? '#ef4444' : 'var(--border)'}`,
                borderRadius: '8px',
                fontSize: '13px',
                color: form.campusLocation ? 'var(--text-primary)' : 'var(--text-muted)',
                outline: 'none',
              }}
            >
              <option value="">Select campus location</option>
              {campusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            {errors.campusLocation && (
              <p style={{ fontSize: '11px', color: '#ef4444', marginTop: '2px' }}>
                {errors.campusLocation}
              </p>
            )}
          </div>

          {/* K-Coin Notice */}
          <div style={{
            background: 'var(--bg-tint)',
            border: '0.5px solid var(--border-green)',
            borderRadius: '8px',
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}>
            <span style={{ fontSize: '16px' }}>🪙</span>
            <p style={{
              fontSize: '12px',
              color: 'var(--text-secondary)',
              margin: 0,
            }}>
              You will earn <strong style={{ color: 'var(--accent)' }}>+10 K-Coins</strong> for listing this item
            </p>
          </div>

          {/* Submit */}
          <Button
            fullWidth
            loading={loading}
            onClick={handleSubmit}
            size="lg"
          >
            List Item
          </Button>
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default AddItemPage;