import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState, Product, AppDispatch } from '../../store/store';
import { toggleFavorite } from '../../store/store';
import { ProductCard } from '../../components/product/ProductCard';
import { API_URL } from '../../config/api';
import heroImg from '../../assets/hero.png';
import shoppingCartIcon from '../../assets/icons/shopping-cart-icon.svg';
import searchIcon from '../../assets/icons/search-icon.svg';
import starFillIcon from '../../assets/icons/star-fill-icon.svg';
import tagIcon from '../../assets/icons/tag-icon.svg';
import rulerIcon from '../../assets/icons/ruler-icon.svg';
import './ProductDetails.css';

interface ProductDetailItem extends Product {
    sku?: string;
    originalPrice?: number;
    rating?: number;
    sold?: number;
    stock?: number;
}

interface ReviewItem {
    id?: string | number;
    productId: string;
    userId: string;
    author: string;
    rating: number;
    date: string;
    variant: string;
    comment: string;
}

export default function ProductDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch<AppDispatch>();

    const products = useSelector((state: RootState) => state.data.products) as ProductDetailItem[];
    const favorites = useSelector((state: RootState) => state.data.favorites);
    const loading = useSelector((state: RootState) => state.data.loading);

    const product = products.find((item) => String(item.id) === String(id)) || products[0];
    const productId = product?.id;
    const isLiked = productId !== undefined ? favorites.includes(productId as never) : false;

    const handleToggleFavorite = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (productId !== undefined) {
            dispatch(toggleFavorite(productId as never));
        }
    };

    const colors = product?.colors?.length ? product.colors : ['#1E3A8A', '#FFFFFF', '#111827', '#6B7280', '#059669'];
    const sizes = product?.sizes?.length ? product.sizes : ['S', 'M', 'L', 'XL'];

    const [activeTab, setActiveTab] = useState<'specs' | 'size' | 'policy'>('specs');
    const [selectedSize, setSelectedSize] = useState('');
    const [selectedColor, setSelectedColor] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [showToast, setShowToast] = useState(false);

    const [reviews, setReviews] = useState<ReviewItem[]>([]);
    const [reviewFilter, setReviewFilter] = useState<number>(0);
    const [newRating, setNewRating] = useState<number>(5);
    const [newComment, setNewComment] = useState<string>('');
    const [canReview, setCanReview] = useState<boolean>(false);
    const [popupMessage, setPopupMessage] = useState('');

    const activeSize = sizes.includes(selectedSize) ? selectedSize : sizes[0];
    const activeColor = colors.includes(selectedColor) ? selectedColor : colors[0];

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [id]);

    useEffect(() => {
        if (!showToast) return;
        const timer = setTimeout(() => setShowToast(false), 1000);
        return () => clearTimeout(timer);
    }, [showToast]);

    useEffect(() => {
        const checkPurchasedProduct = async () => {
            const savedUser = localStorage.getItem('user');
            const user = savedUser ? JSON.parse(savedUser) : null;
            if (!user?.id || productId === undefined) {
                setCanReview(false);
                return;
            }

            try {
                const res = await fetch(`${API_URL}/orders?userId=${encodeURIComponent(user.id)}`);
                const orders = await res.json();
                const hasBought = Array.isArray(orders) && orders.some(
                    (order: { status?: string; items?: Array<{ id?: string | number }> }) =>
                        order.status !== 'cancelled' &&
                        Array.isArray(order.items) &&
                        order.items.some((item) => String(item.id) === String(productId))
                );
                setCanReview(hasBought);
            } catch {
                setCanReview(false);
            }
        };

        checkPurchasedProduct();
    }, [productId]);

    useEffect(() => {
        const fetchReviews = async () => {
            if (productId === undefined) {
                setReviews([]);
                return;
            }
            try {
                const res = await fetch(`${API_URL}/reviews`);
                if (!res.ok) {
                    setReviews([]);
                    return;
                }
                const data = await res.json();
                const matched = Array.isArray(data)
                    ? data.filter((item: ReviewItem) => String(item.productId) === String(productId))
                    : [];
                setReviews(matched.reverse());
            } catch {
                setReviews([]);
            }
        };

        fetchReviews();
    }, [productId]);

    const [relatedProducts, setRelatedProducts] = useState<ProductDetailItem[]>([]);

    useEffect(() => {
        const timer = setTimeout(() => {
            const currentId = String(product?.id ?? '');
            const sameCategory = products.filter(
                (item) =>
                    String(item.id) !== currentId &&
                    item.categoryId !== undefined &&
                    String(item.categoryId) === String(product?.categoryId)
            );
            const pool = sameCategory.length > 0
                ? sameCategory
                : products.filter((item) => String(item.id) !== currentId);

            const shuffled = [...pool];
            for (let i = shuffled.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
            }
            setRelatedProducts(shuffled.slice(0, 3));
        }, 0);

        return () => clearTimeout(timer);
    }, [products, product?.id, product?.categoryId]);


    if (loading && products.length === 0) {
        return <main className="home"><p style={{ textAlign: 'center', padding: '40px' }}>Đang tải dữ liệu...</p></main>;
    }

    const productName = product?.name || 'Áo Polo CVC Coolmax Kháng Khuẩn Cao Cấp (Form Chuẩn Châu Á)';
    const productSku = product?.sku || (product?.id ? `SP-${product.id}` : 'POLO-CVC-01');
    const productImage = product?.image || heroImg;
    const basePrice = Number(product?.price) || 185000;
    const oldPrice = Number(product?.originalPrice || product?.oldPrice) || Math.round(basePrice * 1.2);
    const soldCount = product?.sold || 1890;
    const stockCount = product?.stock || 189;

    const discountPercent = oldPrice > basePrice
        ? Math.round(((oldPrice - basePrice) / oldPrice) * 100)
        : 0;

    const formatPrice = (value: number) => value.toLocaleString('vi-VN') + 'đ';

    const handleQuantityChange = (delta: number) => {
        setQuantity((prev) => Math.max(1, Math.min(stockCount, prev + delta)));
    };

    const filteredReviews = reviewFilter === 0
        ? reviews
        : reviews.filter((item) => item.rating === reviewFilter);

    const averageRating = reviews.length > 0
        ? (reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length).toFixed(1)
        : '0.0';

    const roundedRating = Math.round(Number(averageRating));

    const handleSubmitReview = async (e: React.FormEvent) => {
        e.preventDefault();
        const savedUser = localStorage.getItem('user');
        const user = savedUser ? JSON.parse(savedUser) : null;
        if (!user?.id) {
            setPopupMessage('Vui lòng đăng nhập để gửi đánh giá sản phẩm!');
            return;
        }
        if (!canReview) {
            setPopupMessage('Bạn cần mua và thanh toán sản phẩm này để được đánh giá!');
            return;
        }
        if (!newComment.trim()) {
            setPopupMessage('Vui lòng nhập nội dung đánh giá!');
            return;
        }

        const today = new Date().toLocaleDateString('vi-VN');
        const newReviewPayload: Omit<ReviewItem, 'id'> = {
            productId: String(productId),
            userId: String(user.id),
            author: user.fullName || user.name || user.email || 'Khách hàng',
            rating: newRating,
            date: today,
            variant: `Size ${activeSize}`,
            comment: newComment.trim(),
        };

        try {
            const res = await fetch(`${API_URL}/reviews`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newReviewPayload),
            });
            if (!res.ok) {
                throw new Error('Failed to save review');
            }
            const savedReview = await res.json();
            setReviews((prev) => [savedReview, ...prev]);
            setNewComment('');
            setNewRating(5);
        } catch (error) {
            console.error(error);
            setPopupMessage('Không thể lưu đánh giá lúc này, vui lòng thử lại!');
        }
    };

    const saveItemToCart = async () => {
        const savedUser = localStorage.getItem('user');
        const user = savedUser ? JSON.parse(savedUser) : null;
        if (!user?.id) {
            setPopupMessage('Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng!');
            return false;
        }

        let currentCart = [];
        try {
            const getRes = await fetch(`${API_URL}/cart?userId=${encodeURIComponent(user.id)}`);
            const existing = await getRes.json();
            if (Array.isArray(existing) && existing.length > 0 && Array.isArray(existing[0].items)) {
                currentCart = existing[0].items;
            }
        } catch {
            currentCart = JSON.parse(localStorage.getItem('cart_items') || '[]');
        }

        const itemId = String(product?.id || '1');
        const existingIndex = currentCart.findIndex(
            (i: { id: string; size: string; color: string }) =>
                i.id === itemId && i.size === activeSize && i.color === activeColor
        );

        if (existingIndex >= 0) {
            currentCart[existingIndex].quantity += quantity;
        } else {
            currentCart.push({
                id: itemId,
                name: productName,
                image: productImage,
                size: activeSize,
                color: activeColor,
                sku: productSku,
                price: basePrice,
                oldPrice: oldPrice,
                quantity: quantity,
                selected: true,
            });
        }

        localStorage.setItem('cart_items', JSON.stringify(currentCart));
        window.dispatchEvent(new Event('cartUpdated'));

        try {
            const res = await fetch(`${API_URL}/cart?userId=${encodeURIComponent(user.id)}`);
            const existing = await res.json();

            if (Array.isArray(existing) && existing.length > 0) {
                await fetch(`${API_URL}/cart/${existing[0].id}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ items: currentCart }),
                });
            } else {
                await fetch(`${API_URL}/cart`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        userId: user.id,
                        items: currentCart,
                    }),
                });
            }
        } catch (error) {
            console.error(error);
        }

        return true;
    };

    const handleAddToCart = async () => {
        const ok = await saveItemToCart();
        if (ok) {
            setShowToast(true);
        }
    };

    const handleBuyNow = async () => {
        const ok = await saveItemToCart();
        if (ok) {
            navigate('/cart');
        }
    };

    return (
        <main className="home">
            {showToast && (
                <div className="cart-toast-popup">
                    <span className="toast-check-icon">✓</span>
                    <span>Đã thêm vào giỏ hàng!</span>
                </div>
            )}

            {popupMessage && (
                <div className="review-popup-overlay">
                    <div className="review-popup-box">
                        <p className="review-popup-message">{popupMessage}</p>
                        <button
                            type="button"
                            className="review-popup-btn"
                            onClick={() => setPopupMessage('')}>
                            OK
                        </button>
                    </div>
                </div>
            )}

            <div className="product-details-container">
                <div className="product-main-section">
                    <div className="product-gallery">
                        <div className="main-image-wrapper">
                            <img src={productImage} alt={productName} className="main-image" />
                            <div className="image-actions">
                                <button className={`heart-btn ${isLiked ? 'active' : ''}`} onClick={handleToggleFavorite} aria-label={isLiked ? 'Bỏ yêu thích' : 'Yêu thích'}>
                                    <i className={`${isLiked ? 'fa-solid' : 'fa-regular'} fa-heart`}></i>
                                </button>
                                <button className="zoom-btn">
                                    <img src={searchIcon} alt="Zoom" className="zoom-icon" />
                                </button>
                            </div>
                        </div>
                        <div className="thumbnail-list">
                            <div className="thumbnail-item active">
                                <img src={productImage} alt="Thumb 1" />
                            </div>
                            <div className="thumbnail-item">
                                <img src={productImage} alt="Thumb 2" />
                            </div>
                            <div className="thumbnail-item">
                                <img src={productImage} alt="Thumb 3" />
                            </div>
                            <div className="thumbnail-item">
                                <img src={productImage} alt="Thumb 4" />
                            </div>
                        </div>
                        <div className="policy-box">
                            <p className="policy-text">
                                <strong>Kho Hàng Đồng Phục May Sẵn:</strong> Toàn bộ sản phẩm đều có sẵn hàng tại kho Hà Nội & TP.HCM, giao hàng ngay. <span className="highlight-red">Tùy chọn in/thêu logo lấy gấp trong ngày</span> áp dụng cho các đơn hàng đặt trực tiếp tại xưởng.
                            </p>
                        </div>
                    </div>

                    <div className="product-info-summary">
                        <div className="info-header">
                            <span className="sku-text">Mã SP: {productSku}</span>
                            <span className="status-badge">Sẵn hàng</span>
                        </div>
                        <h1 className="product-title-detail">{productName}</h1>
                        <div className="rating-row">
                            <div className="stars">
                                <img src={starFillIcon} alt="Star" className="star-icon-img" /> {averageRating}
                            </div>
                            <span className="divider">•</span>
                            <span className="review-count">{reviews.length} Đánh giá được duyệt</span>
                            <span className="divider">•</span>
                            <span className="sold-count">Đã bán {soldCount.toLocaleString('vi-VN')} cái</span>
                        </div>

                        <div className="price-box">
                            <div className="price-detail-row">
                                <span className="current-price">{formatPrice(basePrice)}</span>
                                {oldPrice > basePrice && (
                                    <>
                                        <span className="original-price">{formatPrice(oldPrice)}</span>
                                        <span className="discount-badge">-{discountPercent}%</span>
                                    </>
                                )}
                            </div>
                            <p className="price-note">Giá chưa bao gồm VAT và chi phí in/thêu logo theo yêu cầu (nếu có)</p>
                        </div>

                        <div className="discount-tier-box">
                            <div className="tier-header">
                                <img src={tagIcon} alt="Tag" className="tier-icon-img" />
                                <strong>BẢNG CHIẾT KHẤU TỰ ĐỘNG THEO SỐ LƯỢNG</strong>
                            </div>
                            <div className="tier-grid">
                                <div className={`tier-item ${quantity >= 5 && quantity <= 9 ? 'active' : ''}`}>
                                    <span className="tier-qty">Từ 5 - 9 cái</span>
                                    <span className="tier-discount">Giảm 5%</span>
                                    <span className="tier-price">{formatPrice(Math.round(basePrice * 0.95))} / cái</span>
                                </div>
                                <div className={`tier-item ${quantity >= 10 && quantity <= 19 ? 'active' : ''}`}>
                                    <span className="tier-qty">Từ 10 - 19 cái</span>
                                    <span className="tier-discount">Giảm 10%</span>
                                    <span className="tier-price">{formatPrice(Math.round(basePrice * 0.9))} / cái</span>
                                </div>
                                <div className={`tier-item ${quantity >= 20 ? 'active' : ''}`}>
                                    <span className="tier-qty">Từ 20 cái trở lên</span>
                                    <span className="tier-discount">Giảm 15%</span>
                                    <span className="tier-price">{formatPrice(Math.round(basePrice * 0.85))} / cái</span>
                                </div>
                            </div>
                        </div>

                        <div className="option-section">
                            <div className="option-label-row">
                                <span><strong>Màu Sắc:</strong> {activeColor}</span>
                                <span className="stock-info">● Còn {stockCount} sản phẩm</span>
                            </div>
                            <div className="color-options">
                                {colors.map((color: string, index: number) => (
                                    <div
                                        key={index}
                                        className={`color-circle ${activeColor === color ? 'active' : ''}`}
                                        style={{ backgroundColor: color, borderColor: activeColor === color ? '#0088FF' : '#D1D5DB' }}
                                        onClick={() => setSelectedColor(color)}
                                    ></div>
                                ))}
                            </div>
                        </div>

                        <div className="option-section">
                            <div className="option-label-row">
                                <span><strong>Kích Thước Vừa Vặn (Size chuẩn Á Đông):</strong></span>
                                <span className="size-guide" onClick={() => setActiveTab('size')}>
                                    <img src={rulerIcon} alt="Ruler" className="size-icon-img" /> Hướng dẫn chọn size
                                </span>
                            </div>
                            <div className="size-options">
                                {sizes.map((size) => (
                                    <button
                                        key={size}
                                        type="button"
                                        className={`size-btn ${activeSize === size ? 'active' : ''}`}
                                        onClick={() => setSelectedSize(size)}
                                    >
                                        {size}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="quantity-section">
                            <span className="quantity-label"><strong>Số Lượng Mua:</strong></span>
                            <div className="quantity-controls">
                                <div className="quantity-picker">
                                    <button type="button" className="qty-btn" onClick={() => handleQuantityChange(-1)}>-</button>
                                    <input
                                        type="text"
                                        className="qty-input"
                                        value={quantity}
                                        onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                                    />
                                    <button type="button" className="qty-btn" onClick={() => handleQuantityChange(1)}>+</button>
                                </div>
                                <div className="quick-qty-tags">
                                    <button type="button" className="qty-tag" onClick={() => handleQuantityChange(5)}>+5 cái (-5%)</button>
                                    <button type="button" className="qty-tag" onClick={() => handleQuantityChange(10)}>+10 cái (-10%)</button>
                                    <button type="button" className="qty-tag" onClick={() => handleQuantityChange(20)}>+20 cái (-15%)</button>
                                </div>
                            </div>
                        </div>

                        <div className="action-buttons">
                            <button type="button" className="add-to-cart-btn" onClick={handleAddToCart}>
                                <img src={shoppingCartIcon} alt="Cart" className="cart-icon-img" />
                                THÊM VÀO GIỎ HÀNG
                            </button>
                            <button type="button" className="buy-now-btn" onClick={handleBuyNow}>
                                MUA NGAY - NHẬN TRONG 24H
                            </button>
                        </div>
                    </div>
                </div>

                <div className="product-tabs-section">
                    <div className="tab-header">
                        <button
                            className={`tab-btn ${activeTab === 'specs' ? 'active' : ''}`}
                            onClick={() => setActiveTab('specs')}
                        >
                            Chất Liệu & Thông Số Kỹ Thuật
                        </button>
                        <button
                            className={`tab-btn ${activeTab === 'size' ? 'active' : ''}`}
                            onClick={() => setActiveTab('size')}
                        >
                            Bảng Tra Cứu Size Chuẩn
                        </button>
                        <button
                            className={`tab-btn ${activeTab === 'policy' ? 'active' : ''}`}
                            onClick={() => setActiveTab('policy')}
                        >
                            Chính Sách Đổi Trả & Phụ Phí
                        </button>
                    </div>

                    {activeTab === 'specs' && (
                        <div className="tab-content">
                            <h3 className="tab-title">Đặc tính vải dệt Coolmax CVC Doanh Nghiệp</h3>
                            <p className="tab-description">
                                Dòng áo polo đồng phục may sẵn sử dụng kết hợp sợi vóc dệt dặn tỉ lệ đạt <strong>65% Cotton sợi bông tự nhiên</strong> mang đến cảm giác êm ái, thân thiện tuyệt đối với làn da, kết hợp cùng <strong>35% Sợi công nghệ Coolmax</strong> với cấu trúc thoáng khí hình thoi giúp tốc độ bay hơi mồ hôi gấp 3 lần so với thông thường.
                            </p>
                            <div className="spec-grid">
                                <div className="spec-card">
                                    <span className="spec-label">Định lượng sợi</span>
                                    <span className="spec-value">220 GSM (Độ dày tối ưu)</span>
                                </div>
                                <div className="spec-card">
                                    <span className="spec-label">Tỉ lệ co giãn</span>
                                    <span className="spec-value">Co giãn 4 chiều (Spandex)</span>
                                </div>
                                <div className="spec-card">
                                    <span className="spec-label">Công nghệ nhuộm</span>
                                    <span className="spec-value">Bền màu tuyệt đối (Đạt chuẩn 4.5/5)</span>
                                </div>
                                <div className="spec-card">
                                    <span className="spec-label">Đặc tính bề mặt</span>
                                    <span className="spec-value">Chống xù lông, rụng chỉ khi giặt máy</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'size' && (
                        <div className="tab-content">
                            <h3 className="tab-title">Bảng Thông Số Size Áo Polo Chuẩn Form Á Đông</h3>
                            <p className="tab-description">
                                Khuyến nghị quý khách chọn size theo chiều cao và cân nặng để có form áo vừa vặn nhất. Trường hợp nằm ở giữa 2 size, ưu tiên chọn size lớn hơn nếu thích mặc thoải mái.
                            </p>
                            <div className="size-table-wrapper">
                                <table className="size-table">
                                    <thead>
                                    <tr>
                                        <th>Size</th>
                                        <th>Chiều cao (cm)</th>
                                        <th>Cân nặng (kg)</th>
                                        <th>Rộng vai (cm)</th>
                                        <th>Dài áo (cm)</th>
                                        <th>Vòng ngực (cm)</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    <tr>
                                        <td><strong className="size-tag">S</strong></td>
                                        <td>150 - 160</td>
                                        <td>45 - 53</td>
                                        <td>40</td>
                                        <td>65</td>
                                        <td>90</td>
                                    </tr>
                                    <tr className="highlight-row">
                                        <td><strong className="size-tag">M</strong></td>
                                        <td>160 - 167</td>
                                        <td>54 - 62</td>
                                        <td>42</td>
                                        <td>67</td>
                                        <td>94</td>
                                    </tr>
                                    <tr>
                                        <td><strong className="size-tag">L</strong></td>
                                        <td>167 - 173</td>
                                        <td>63 - 70</td>
                                        <td>44</td>
                                        <td>70</td>
                                        <td>98</td>
                                    </tr>
                                    <tr>
                                        <td><strong className="size-tag">XL</strong></td>
                                        <td>173 - 178</td>
                                        <td>71 - 78</td>
                                        <td>46</td>
                                        <td>72</td>
                                        <td>102</td>
                                    </tr>
                                    <tr>
                                        <td><strong className="size-tag">2XL</strong></td>
                                        <td>178 - 183</td>
                                        <td>79 - 86</td>
                                        <td>48</td>
                                        <td>74</td>
                                        <td>106</td>
                                    </tr>
                                    <tr>
                                        <td><strong className="size-tag">3XL</strong></td>
                                        <td>183 - 188</td>
                                        <td>87 - 95</td>
                                        <td>50</td>
                                        <td>76</td>
                                        <td>110</td>
                                    </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'policy' && (
                        <div className="tab-content">
                            <h3 className="tab-title">Chính Sách Bảo Hành, Đổi Trả & Phụ Phí In Thêu</h3>
                            <p className="tab-description">
                                VIETUNIFORM cam kết mang lại sự hài lòng tuyệt đối cho doanh nghiệp với các điều khoản bảo hành công khai, minh bạch.
                            </p>

                            <div className="policy-grid">
                                <div className="policy-card">
                                    <div className="policy-card-header">
                                        <span className="policy-badge green">Miễn Phí</span>
                                        <h4>Chính Sách Đổi Trả</h4>
                                    </div>
                                    <ul className="policy-list">
                                        <li><strong>1 Đổi 1 trong 15 ngày:</strong> Áp dụng cho các sản phẩm bị lỗi sản xuất, sai màu vải, rách chỉ hoặc sai logo.</li>
                                        <li><strong>Hỗ trợ đổi size:</strong> Miễn phí đổi size trong 7 ngày nếu áo chưa qua sử dụng và còn nguyên tem mác.</li>
                                        <li><strong>Bảo hành in/thêu 12 tháng:</strong> Cam kết hình in không bong tróc, thêu không sút chỉ.</li>
                                    </ul>
                                </div>

                                <div className="policy-card">
                                    <div className="policy-card-header">
                                        <span className="policy-badge blue">Bảng Giá</span>
                                        <h4>Phụ Phí In & Thêu Logo</h4>
                                    </div>
                                    <div className="fee-table">
                                        <div className="fee-row">
                                            <span>In lụa / In chuyển nhiệt (1 vị trí)</span>
                                            <strong>+10.000đ / cái</strong>
                                        </div>
                                        <div className="fee-row">
                                            <span>Thêu vi tính chất lượng cao (1 vị trí)</span>
                                            <strong>+15.000đ / cái</strong>
                                        </div>
                                        <div className="fee-row">
                                            <span>In/Thêu tên riêng cá nhân lên ngực</span>
                                            <strong>+20.000đ / cái</strong>
                                        </div>
                                        <div className="fee-row highlight">
                                            <span>Miễn phí In/Thêu 1 vị trí</span>
                                            <strong className="text-free">Đơn từ 50 cái</strong>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="product-reviews-section">
                    <div className="reviews-header">
                        <h2 className="reviews-title">Đánh Giá Sản Phẩm ({reviews.length})</h2>
                    </div>

                    <div className="reviews-overview">
                        <div className="reviews-score-box">
                            <div className="score-number">
                                <span>{averageRating}</span>
                                <small>/ 5</small>
                            </div>
                            <div className="score-stars">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <i
                                        key={star}
                                        className={`fa-solid fa-star ${star <= roundedRating ? 'filled' : ''}`}
                                    ></i>
                                ))}
                            </div>
                            <p className="score-count">Dựa trên {reviews.length} đánh giá</p>
                        </div>

                        <div className="reviews-bars">
                            {[5, 4, 3, 2, 1].map((star) => {
                                const count = reviews.filter((r) => r.rating === star).length;
                                const percent = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
                                return (
                                    <div key={star} className="rating-bar-row">
                                        <span className="bar-label">{star} sao</span>
                                        <div className="bar-track">
                                            <div className="bar-fill" style={{ width: `${percent}%` }}></div>
                                        </div>
                                        <span className="bar-count">{count}</span>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="reviews-filter-box">
                            <span className="filter-title">Lọc theo đánh giá:</span>
                            <div className="filter-buttons">
                                <button
                                    type="button"
                                    className={`review-filter-btn ${reviewFilter === 0 ? 'active' : ''}`}
                                    onClick={() => setReviewFilter(0)}
                                >
                                    Tất cả ({reviews.length})
                                </button>
                                {[5, 4, 3, 2, 1].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        className={`review-filter-btn ${reviewFilter === star ? 'active' : ''}`}
                                        onClick={() => setReviewFilter(star)}
                                    >
                                        {star} Sao ({reviews.filter((r) => r.rating === star).length})
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {canReview ? (
                        <form className="review-form" onSubmit={handleSubmitReview}>
                            <h3 className="review-form-title">Viết đánh giá của bạn</h3>
                            <div className="review-star-picker">
                                <span>Chất lượng sản phẩm:</span>
                                <div className="star-picker-list">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            className={`star-pick-btn ${star <= newRating ? 'active' : ''}`}
                                            onClick={() => setNewRating(star)}
                                        >
                                            <i className="fa-solid fa-star"></i>
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <textarea
                                className="review-textarea"
                                rows={3}
                                placeholder="Chia sẻ cảm nhận của bạn về chất liệu vải, đường may, form dáng..."
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                            />
                            <div className="review-form-footer">
                                <span className="review-variant-note">Phân loại đang chọn: <strong>Size {activeSize}</strong></span>
                                <button type="submit" className="submit-review-btn">Gửi Đánh Giá</button>
                            </div>
                        </form>
                    ) : (
                        <div className="review-locked-box">
                            <div className="review-locked-info">
                                <i className="fa-solid fa-bag-shopping"></i>
                                <div>
                                    <strong>Bạn cần mua và thanh toán sản phẩm này để được đánh giá</strong>
                                    <p>Chỉ khách hàng đã đặt mua sản phẩm thành công mới có thể gửi nhận xét thực tế.</p>
                                </div>
                            </div>
                            <button type="button" className="review-buy-btn" onClick={handleBuyNow}>
                                Mua Ngay Để Đánh Giá
                            </button>
                        </div>
                    )}

                    <div className="review-list">
                        {filteredReviews.length === 0 ? (
                            <p className="empty-reviews">Chưa có đánh giá nào cho sản phẩm này.</p>
                        ) : (
                            filteredReviews.map((item, idx) => (
                                <div key={item.id ?? idx} className="review-card">
                                    <div className="review-card-top">
                                        <div className="review-author-info">
                                            <div className="review-avatar">{item.author.charAt(0).toUpperCase()}</div>
                                            <div>
                                                <div className="review-author-row">
                                                    <strong className="review-author-name">{item.author}</strong>
                                                    <span className="verified-buyer">✓ Đã mua hàng</span>
                                                </div>
                                                <div className="review-stars">
                                                    {[1, 2, 3, 4, 5].map((star) => (
                                                        <i
                                                            key={star}
                                                            className={`fa-solid fa-star ${star <= item.rating ? 'filled' : ''}`}
                                                        ></i>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                        <span className="review-meta">{item.date} • Phân loại: {item.variant}</span>
                                    </div>
                                    <p className="review-comment">{item.comment}</p>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <div className="cross-sell-section">
                    <div className="cross-sell-header">
                        <div>
                            <span className="sub-title">SẢN PHẨM TƯƠNG TỰ</span>
                            <h2>Sản Phẩm Có Sẵn Cùng Loại</h2>
                        </div>
                        <Link
                            to={product?.categoryId ? `/search?cat=${product.categoryId}` : '/search'}
                            className="view-all-link"
                        >
                            Xem toàn bộ sản phẩm có sẵn →
                        </Link>
                    </div>
                    <div className="cross-sell-grid">
                        {relatedProducts.map((item) => (
                            <ProductCard key={item.id} product={item} />
                        ))}
                    </div>
                </div>
            </div>
        </main>
    );
}