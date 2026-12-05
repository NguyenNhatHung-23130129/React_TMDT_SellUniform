import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import { ProductCard as ProductItem } from '../../components/product/ProductCard';
import './ProductCard.scss';
import { Link } from "react-router";

export default function ProductCard() {
    const allProducts = useSelector((state: RootState) => state.data.products);
    const loading = useSelector((state: RootState) => state.data.loading);

    if (loading && allProducts.length === 0) {
        return <p style={{ textAlign: 'center', padding: '40px' }}>Đang tải sản phẩm...</p>;
    }

    const products = allProducts.slice(0,12);

    return (
        <section className="product-section">
            <div className="head">
                <h2 className="title">Top sản phẩm nổi bật tháng 12</h2>
            </div>
            <div className="grid">
                {products.map((product: any) => (
                    <ProductItem key={product.id} product={product} />
                ))}
            </div>
            <div className="buttonView">
                <Link to="/search" className="buy-btn">Xem thêm sản phẩm
                </Link>
            </div>
        </section>
    );
}