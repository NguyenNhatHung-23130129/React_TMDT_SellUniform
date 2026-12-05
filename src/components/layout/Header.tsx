import { Link, useNavigate, useLocation } from 'react-router';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import { SearchAutocomplete } from '../../utils/SearchAutocomplete';
import './Header.scss';

type HeaderProps = {
  isOrderHistory?: boolean;
  onOrdersClick?: () => void;
};

export default function Header({ isOrderHistory = false }: HeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const favorites = useSelector((state: RootState) => state.data.favorites);

  return (
      <header className="header container">
        <div className="brand">
          <Link to="/" className="brand" aria-label="Trang chủ">VIETUNIFORM</Link>

        </div>
          <div className="search">
              <SearchAutocomplete />
          </div>
          <nav className="nav">
          <Link to="/about" className={location.pathname === '/shop' ? 'active' : undefined}>Cửa hàng</Link>
          <Link to="/search" className={location.pathname === '/search' ? 'active' : undefined}>Sản phẩm</Link>
          <Link to="/orders" className={isOrderHistory ? 'active' : undefined}>Đơn hàng</Link>
          <Link to="/checkout" className={location.pathname === '/checkout' ? 'active' : undefined}>Thanh toán</Link>
        </nav>

        <div className="actions">
          <button aria-label="Yêu thích" onClick={() => navigate('/favorites')}>
            <img src="/src/assets/icons/favorite-icon.svg" alt="Yêu thích" />
            <span className="badge">{favorites.length}</span>
          </button>
          <button aria-label="Giỏ hàng" onClick={() => navigate('/cart')}>
            <img src="/src/assets/icons/cart-icon.svg" alt="Giỏ hàng" />
            <span className="badge">4</span>
          </button>
          <Link to="/auth/login" className="login">Đăng nhập</Link>
        </div>
      </header>
  );
}