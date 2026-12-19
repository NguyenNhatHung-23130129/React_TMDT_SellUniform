import { type FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import imagePrice from '../../assets/images/banggia.png';
import { API_URL } from '../../config/api';
import { uploadToCloudinary } from '../../config/cloudinary';
import { basePrices, colorsObj, fabrics, imageUrl, productTypes, sizes } from '../../data/mockProducts';
import ImageUpload from '../../utils/ImageUpload';
import './CustomOrder.scss';

const PRINT_FEES = { in: 20000, thêu: 50000 } as const;
const FABRIC_FEES: Record<string, number> = { Cotton: 0, CVC: 10000, Polyester: 15000 };
const COLOR_LABELS = Object.fromEntries(colorsObj.map((c) => [c.value, c.label]));
const money = (v: number) => `${v.toLocaleString('vi-VN')} đ`;

const api = async <T = unknown>(path: string, method = 'GET', body?: unknown): Promise<T> => {
    const res = await fetch(`${API_URL}${path}`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        ...(body !== undefined && { body: JSON.stringify(body) })
    });
    const text = await res.text();
    return (text ? JSON.parse(text) : null) as T;
};

export default function CustomOrder() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || 'null');

    const [imageSrc, setImageSrc] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const [form, setForm] = useState({
        productType: productTypes[0] ?? 'Áo Polo',
        color: colorsObj[0]?.value ?? '#ffffff',
        fabric: fabrics[0] ?? 'Cotton',
        printingMethod: 'in' as keyof typeof PRINT_FEES,
        sizes: Object.fromEntries(sizes.map((s) => [s, 0])) as Record<string, number>,
        note: ''
    });

    useEffect(() => {
        if (!user?.id) navigate('/auth/login');
    }, [navigate, user?.id]);

    if (!user?.id) return null;

    const quantity = Object.values(form.sizes).reduce((sum, v) => sum + (Number(v) || 0), 0);
    const colorLabel = COLOR_LABELS[form.color] ?? form.color;
    const unitPrice = (basePrices[form.productType] ?? 100000) + PRINT_FEES[form.printingMethod] + (FABRIC_FEES[form.fabric] ?? 0);
    const totalPrice = unitPrice * quantity;

    const handleImageChange = async (file: File | null) => {
        setImageSrc(null);
        if (!file) return;
        setBusy(true);
        setImageSrc(await uploadToCloudinary(file));
        setBusy(false);
    };

    const submitOrder = async (e: FormEvent) => {
        e.preventDefault();
        if (busy || quantity < 1) return;

        setBusy(true);
        const image = imageSrc || imageUrl;
        const saved = await api<{ id: string }>('/customOrders', 'POST', {
            ...form,
            quantity,
            color: colorLabel,
            image,
            unitPrice,
            totalPrice,
            userId: user.id,
            status: 'pending',
            createdAt: new Date().toISOString()
        });

        const newItem = {
            id: `custom-${saved.id}`,
            name: `${form.productType} (Đặt may)`,
            image,
            size: 'Nhiều size',
            color: colorLabel,
            sku: `CUSTOM-${saved.id}`,
            price: unitPrice,
            oldPrice: 0,
            quantity,
            selected: true
        };

        const [cart] = await api<{ id: string; items?: typeof newItem[] }[]>(`/cart?userId=${encodeURIComponent(user.id)}`);
        const items = [...(cart?.items ?? []).filter((i) => i.id !== newItem.id), newItem];
        await (cart ? api(`/cart/${cart.id}`, 'PATCH', { items }) : api('/cart', 'POST', { userId: user.id, items }));

        window.dispatchEvent(new Event('cartUpdated'));
        navigate('/cart');
    };

    return (
        <div className="custom-order">
            <form className="custom-card" onSubmit={submitOrder}>
                <div className="imagePrice"><img src={imagePrice} alt="Bảng giá" /></div>
                <h2>Đặt may áo theo yêu cầu</h2>

                <div className="custom-grid">
                    <div className="field">
                        <label>Loại áo</label>
                        <select value={form.productType} onChange={(e) => setForm({ ...form, productType: e.target.value })}>
                            {productTypes.map((v) => <option key={v} value={v}>{v}</option>)}
                        </select>
                    </div>
                    <div className="field">
                        <label>Màu sắc</label>
                        <select value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })}>
                            {colorsObj.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                        </select>
                    </div>
                    <div className="field">
                        <label>Chất liệu</label>
                        <select value={form.fabric} onChange={(e) => setForm({ ...form, fabric: e.target.value })}>
                            {fabrics.map((v) => <option key={v} value={v}>{v}</option>)}
                        </select>
                    </div>
                    <div className="field">
                        <label>Cách hiện họa tiết</label>
                        <select value={form.printingMethod} onChange={(e) => setForm({ ...form, printingMethod: e.target.value as keyof typeof PRINT_FEES })}>
                            <option value="in">In</option>
                            <option value="thêu">Thêu</option>
                        </select>
                    </div>
                </div>

                <div className="custom-size">
                    <h3>Số lượng theo size</h3>
                    <div className="size-row">
                        {sizes.map((s) => (
                            <div key={s} className="size-cell">
                                <label>{s}</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={form.sizes[s] ?? 0}
                                    onChange={(e) => setForm({ ...form, sizes: { ...form.sizes, [s]: Math.max(0, Number(e.target.value) || 0) } })}
                                />
                            </div>
                        ))}
                    </div>
                </div>

                <div className="custom-image">
                    <ImageUpload onImageChange={handleImageChange} disabled={busy} />
                    {imageSrc && <img src={imageSrc} alt="Xem trước" className="custom-preview" />}
                </div>

                <div className="field full">
                    <label>Ghi chú thêm (nếu có)</label>
                    <textarea value={form.note} placeholder="Ví dụ: In logo trước ngực" onChange={(e) => setForm({ ...form, note: e.target.value })} />
                </div>

                <div className="custom-summary">
                    <div><span>Tổng số lượng:</span> <b>{quantity} áo</b></div>
                    <div><span>Đơn giá:</span> <b>{money(unitPrice)}</b></div>
                    <div className="total"><span>Tổng tiền:</span> <b>{money(totalPrice)}</b></div>
                </div>

                <div className="custom-actions">
                    <button type="button" onClick={() => navigate('/')}>Hủy</button>
                    <button type="submit" disabled={busy || quantity < 1}>
                        {busy ? 'Đang xử lý...' : 'Thêm vào giỏ hàng'}
                    </button>
                </div>
            </form>
        </div>
    );
}