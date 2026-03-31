import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Navbar from '../../components/layout/Navbar';
import BottomNav from '../../components/layout/BottomNav';
import useAuthStore from '../../store/authStore';
import itemService from '../../services/item.service';
import {
  formatPrice,
  formatCampus,
  formatCondition,
  formatRentUnit,
  timeAgo,
} from '../../utils/formatters';

const ItemDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportDetails, setReportDetails] = useState('');
  const [reporting, setReporting] = useState(false);

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const res = await itemService.getItemById(id);
        setItem(res.data.data);
      } catch (err) {
        if (err.response?.status === 401) {
          toast.error('Please login to view this item');
          navigate('/auth');
        } else {
          toast.error('Item not found');
          navigate('/');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchItem();
  }, [id]);

  const handleReport = async () => {
    if (!reportReason) return toast.error('Select a reason');
    setReporting(true);
    try {
      await itemService.reportItem(id, {
        reason: reportReason,
        details: reportDetails || undefined,
      });
      toast.success('Item reported. Our team will review it.');
      setShowReport(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to report');
    } finally {
      setReporting(false);
    }
  };

  const handleRequestAction = () => {
    if (!isAuthenticated) {
      toast.error('Please login to request this item');
      navigate('/auth');
      return;
    }
    navigate(`/request/${id}`);
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg-base)' }}>
        <Navbar />
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '60vh',
          }}
        >
          <div style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            Loading...
          </div>
        </div>
      </div>
    );
  }

  if (!item) return null;

  const canBuy = item.type === 'BUY' || item.type === 'BOTH';
  const canRent = item.type === 'RENT' || item.type === 'BOTH';

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)' }}>
      <Navbar />

      <div
        style={{
          maxWidth: '900px',
          margin: '0 auto',
          padding: '20px 16px 100px',
        }}
      >
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--text-muted)',
            fontSize: '13px',
            padding: '0 0 16px',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2">
            <path d="m15 18-6-6 6-6" />
          </svg>
          Back
        </button>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr',
            gap: '24px',
          }}
          className="md:grid-cols-2"
        >
          {/* Images */}
          <div>
            <div
              style={{
                background: 'var(--bg-tint)',
                borderRadius: '12px',
                overflow: 'hidden',
                aspectRatio: '4/3',
                position: 'relative',
              }}
            >
              {item.images?.length > 0 ? (
                <img
                  src={item.images[activeImage]}
                  alt={item.title}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />
              ) : (
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '64px',
                  }}
                >
                  📦
                </div>
              )}
            </div>

            {/* Image Thumbnails */}
            {item.images?.length > 1 && (
              <div
                style={{
                  display: 'flex',
                  gap: '8px',
                  marginTop: '10px',
                  overflowX: 'auto',
                }}
              >
                {item.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    style={{
                      width: '60px',
                      height: '60px',
                      flexShrink: 0,
                      borderRadius: '8px',
                      overflow: 'hidden',
                      border: activeImage === i
                        ? '2px solid var(--accent)'
                        : '0.5px solid var(--border)',
                      padding: 0,
                      cursor: 'pointer',
                    }}
                  >
                    <img
                      src={img}
                      alt=""
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

            {/* Type Badge */}
            <div style={{ display: 'flex', gap: '6px' }}>
              {canBuy && (
                <span style={{
                  background: 'var(--tag-sell-bg)',
                  color: 'var(--tag-sell-text)',
                  fontSize: '10px', fontWeight: 600,
                  padding: '4px 10px', borderRadius: '4px',
                }}>
                  BUY
                </span>
              )}
              {canRent && (
                <span style={{
                  background: 'var(--tag-rent-bg)',
                  color: 'var(--tag-rent-text)',
                  fontSize: '10px', fontWeight: 600,
                  padding: '4px 10px', borderRadius: '4px',
                }}>
                  RENT
                </span>
              )}
            </div>

            {/* Title */}
            <h1
              style={{
                fontSize: '20px',
                fontWeight: 600,
                color: 'var(--text-primary)',
                margin: 0,
                lineHeight: 1.3,
              }}
            >
              {item.title}
            </h1>

            {/* Product ID */}
            <p style={{
              fontSize: '11px',
              color: 'var(--text-muted)',
              margin: 0,
              letterSpacing: '0.04em',
            }}>
              {item.id}
            </p>

            {/* Price */}
            <div
              style={{
                background: 'var(--bg-tint)',
                border: '0.5px solid var(--border-green)',
                borderRadius: '10px',
                padding: '14px 16px',
              }}
            >
              {canBuy && (
                <div style={{ marginBottom: canRent ? '8px' : 0 }}>
                  <span style={{
                    fontSize: '11px',
                    color: 'var(--text-muted)',
                    display: 'block',
                    marginBottom: '2px',
                  }}>
                    Buy Price
                  </span>
                  <span style={{
                    fontSize: '22px',
                    fontWeight: 600,
                    color: 'var(--accent)',
                  }}>
                    {formatPrice(item.buyPrice)}
                  </span>
                </div>
              )}
              {canRent && (
                <div>
                  <span style={{
                    fontSize: '11px',
                    color: 'var(--text-muted)',
                    display: 'block',
                    marginBottom: '2px',
                  }}>
                    Rent Price
                  </span>
                  <span style={{
                    fontSize: '22px',
                    fontWeight: 600,
                    color: 'var(--accent)',
                  }}>
                    {formatPrice(item.rentPrice)}
                    <span style={{ fontSize: '13px', fontWeight: 400 }}>
                      {' '}{formatRentUnit(item.rentUnit)}
                    </span>
                  </span>
                </div>
              )}
            </div>

            {/* Meta Info */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  Condition
                </span>
                <span style={{ fontSize: '12px', color: 'var(--text-primary)', fontWeight: 500 }}>
                  {formatCondition(item.condition)}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  Pickup Location
                </span>
                <span style={{ fontSize: '12px', color: 'var(--text-primary)', fontWeight: 500 }}>
                  {formatCampus(item.campusLocation)}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  Category
                </span>
                <span style={{ fontSize: '12px', color: 'var(--text-primary)', fontWeight: 500 }}>
                  {item.category?.icon} {item.category?.name}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  Quantity Available
                </span>
                <span style={{ fontSize: '12px', color: 'var(--text-primary)', fontWeight: 500 }}>
                  {item.quantity}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  Listed
                </span>
                <span style={{ fontSize: '12px', color: 'var(--text-primary)', fontWeight: 500 }}>
                  {timeAgo(item.createdAt)}
                </span>
              </div>
            </div>

            {/* Description */}
            <div>
              <p style={{
                fontSize: '12px',
                color: 'var(--text-muted)',
                marginBottom: '6px',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
              }}>
                Description
              </p>
              <p style={{
                fontSize: '13px',
                color: 'var(--text-primary)',
                lineHeight: 1.7,
                margin: 0,
              }}>
                {item.description}
              </p>
            </div>

            {/* Security Deposit Notice */}
            <div style={{
              background: 'var(--bg-base)',
              border: '0.5px solid var(--border)',
              borderRadius: '8px',
              padding: '10px 14px',
            }}>
              <p style={{
                fontSize: '11px',
                color: 'var(--text-muted)',
                margin: 0,
                lineHeight: 1.6,
              }}>
                🔒 A refundable security deposit of{' '}
                <strong style={{ color: 'var(--accent)' }}>₹5</strong>
                {' '}is required from both parties to initiate a transaction.
              </p>
            </div>

            {/* Action Buttons */}
            {item.status === 'AVAILABLE' ? (
              <div style={{ display: 'flex', gap: '10px' }}>
                {canBuy && (
                  <button
                    onClick={handleRequestAction}
                    style={{
                      flex: 1,
                      height: '42px',
                      background: 'var(--accent)',
                      border: 'none',
                      borderRadius: '10px',
                      color: '#fff',
                      fontSize: '13px',
                      fontWeight: 500,
                      cursor: 'pointer',
                    }}
                  >
                    Request to Buy
                  </button>
                )}
                {canRent && (
                  <button
                    onClick={handleRequestAction}
                    style={{
                      flex: 1,
                      height: '42px',
                      background: canBuy ? 'transparent' : 'var(--accent)',
                      border: canBuy
                        ? '0.5px solid var(--accent)'
                        : 'none',
                      borderRadius: '10px',
                      color: canBuy ? 'var(--accent)' : '#fff',
                      fontSize: '13px',
                      fontWeight: 500,
                      cursor: 'pointer',
                    }}
                  >
                    Request to Rent
                  </button>
                )}
              </div>
            ) : (
              <div style={{
                height: '42px',
                background: 'var(--bg-base)',
                border: '0.5px solid var(--border)',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '13px',
                color: 'var(--text-muted)',
              }}>
                This item is no longer available
              </div>
            )}

            {/* Disclaimer */}
            <p style={{
              fontSize: '11px',
              color: 'var(--text-muted)',
              margin: 0,
              lineHeight: 1.6,
              textAlign: 'center',
            }}>
              Kampus Kart is not responsible for item condition or exchange
              disputes. Inspect before paying.
            </p>

            {/* Report Link */}
            {isAuthenticated && (
              <button
                onClick={() => setShowReport(true)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '11px',
                  color: 'var(--text-muted)',
                  textDecoration: 'underline',
                  padding: 0,
                  textAlign: 'center',
                }}
              >
                Report this item
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Report Modal */}
      {showReport && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 300,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowReport(false);
          }}
        >
          <div style={{
            background: 'var(--bg-surface)',
            borderRadius: '16px',
            padding: '24px',
            width: '100%',
            maxWidth: '400px',
            border: '0.5px solid var(--border)',
          }}>
            <h3 style={{
              fontSize: '16px',
              fontWeight: 500,
              color: 'var(--text-primary)',
              margin: '0 0 16px',
            }}>
              Report Item
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
              {['INAPPROPRIATE', 'FAKE', 'SPAM', 'OTHER'].map((reason) => (
                <label
                  key={reason}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    cursor: 'pointer',
                    fontSize: '13px',
                    color: 'var(--text-primary)',
                  }}
                >
                  <input
                    type="radio"
                    name="reason"
                    value={reason}
                    checked={reportReason === reason}
                    onChange={(e) => setReportReason(e.target.value)}
                  />
                  {reason.charAt(0) + reason.slice(1).toLowerCase()}
                </label>
              ))}
            </div>

            <textarea
              placeholder="Additional details (optional)"
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              rows={3}
              style={{
                width: '100%',
                padding: '10px',
                background: 'var(--bg-base)',
                border: '0.5px solid var(--border)',
                borderRadius: '8px',
                fontSize: '13px',
                color: 'var(--text-primary)',
                resize: 'none',
                outline: 'none',
                marginBottom: '14px',
                boxSizing: 'border-box',
              }}
            />

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setShowReport(false)}
                style={{
                  flex: 1, height: '38px',
                  background: 'transparent',
                  border: '0.5px solid var(--border)',
                  borderRadius: '8px',
                  fontSize: '13px',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleReport}
                disabled={reporting}
                style={{
                  flex: 1, height: '38px',
                  background: '#ef4444',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 500,
                  color: '#fff',
                  cursor: 'pointer',
                  opacity: reporting ? 0.7 : 1,
                }}
              >
                {reporting ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
};

export default ItemDetailPage;