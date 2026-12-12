import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { API_URL } from '../../config/api';
import { basePrices, colorsObj, fabrics, imageUrl, productTypes, sizes } from '../../data/mockProducts';
import ImageUpload from '../../utils/ImageUpload';
import './CustomOrder.scss';
import imagePrice from '../../assets/images/banggia.png';

const PRINT_FEES = { in: 20000, thêu: 50000 };
const FABRIC_FEES = { Cotton: 0, CVC: 10000, Polyester: 15000 };
const COLOR_LABELS = Object.fromEntries(colorsObj.map((c) => [c.value, c.label]));
const PRINT_METHODS = ['in', 'thêu'] as const;
const money = (v: number) => `${v.toLocaleString('vi-VN')} đ`;

async function fetchJson(url: string, body?: unknown, method = 'POST') {
    const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        ...(body ? { body: JSON.stringify(body) } : {}),
    });
    if (!res.ok) throw new Error(`API ${method} ${url} thất bại`);
    return res.json();
}

export default function CustomOrder() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const [image, setImage] = useState<File | null>(null);
    const [step, setStep] = useState<'form' | 'confirm'>('form');
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        productType: productTypes[0] ?? 'Áo Polo',
        color: '#ffffff',
        fabric: fabrics[0] ?? 'Cotton',
        printingMethod: 'in' as 'in' | 'thêu',
        quantity: 10,
        sizes: Object.fromEntries(sizes.map((s) => [s, 0])),
        note: '',
    });

    useEffect(() => {
        if (!user?.id) navigate('/auth/login');
    }, [navigate, user?.id]);

    if (!user?.id) return null;

    const colorLabel = COLOR_LABELS[form.color] ?? form.color;
    const unitPrice = (basePrices[form.productType] ?? 100000)
        + PRINT_FEES[form.printingMethod]
        + (FABRIC_FEES[form.fabric as keyof typeof FABRIC_FEES] ?? 0);
    const totalPrice = unitPrice * form.quantity;
    const sizeTotal = Object.values(form.sizes).reduce((a, b) => a + b, 0);

    const selects = [
        {
            label: 'Loại áo',
            value: form.productType,
            options: productTypes.map((v) => ({ value: v, text: v })),
            onChange: (v: string) => setForm((p) => ({ ...p, productType: v })),
        },
        {
            label: 'Màu sắc',
            value: form.color,
            options: colorsObj.map((c) => ({ value: c.value, text: c.label })),
            onChange: (v: string) => setForm((p) => ({ ...p, color: v })),
        },
        {
            label: 'Chất liệu',
            value: form.fabric,
            options: fabrics.map((v) => ({ value: v, text: v })),
            onChange: (v: string) => setForm((p) => ({ ...p, fabric: v })),
        },
        {
            label: 'Cách hiện họa tiết',
            value: form.printingMethod,
            options: PRINT_METHODS.map((v) => ({ value: v, text: v === 'in' ? 'In' : 'Thêu' })),
            onChange: (v: string) => setForm((p) => ({ ...p, printingMethod: v as 'in' | 'thêu' })),
        },
    ];

    const summary = [
        ['Loại áo', form.productType],
        ['Màu', colorLabel],
        ['Chất liệu', form.fabric],
        ['Phương thức', form.printingMethod === 'in' ? 'In' : 'Thêu'],
        ['Số lượng', form.quantity],
        ['Chi tiết size', sizes.map((s) => `${s}: ${form.sizes[s]}`).join(' • ')],
        ...(form.note ? [['Ghi chú', form.note]] : []),
    ];

    const add = async () => {
        if (saving) return;
        setSaving(true);
        const saved = await fetchJson(`${API_URL}/customOrders`, {
            userId: user.id, productType: form.productType, color: colorLabel,
            fabric: form.fabric, printingMethod: form.printingMethod, quantity: form.quantity,
            sizes: form.sizes, note: form.note, unitPrice, totalPrice,
            status: 'pending', createdAt: new Date().toISOString(),
        });

        const item = {
            id: `custom-${saved.id}`,
            name: `${form.productType} (Đặt may)`,
            image: image ? URL.createObjectURL(image) : imageUrl,
            size: 'Nhiều size', color: colorLabel, sku: `CUSTOM-${saved.id}`,
            price: unitPrice, oldPrice: 0, quantity: form.quantity,
            selected: true,
        };

        const cart = JSON.parse(localStorage.getItem('cart_items') || '[]');
        localStorage.setItem('cart_items', JSON.stringify([...cart, item]));
        window.dispatchEvent(new Event('cartUpdated'));

        const existing = await fetchJson(`${API_URL}/cart?userId=${encodeURIComponent(user.id)}`);
        const c = Array.isArray(existing) && existing[0] ? existing[0] : null;

        if (c?.id) {
            await fetchJson(`${API_URL}/cart/${c.id}`, { items: [...cart, item] }, 'PATCH');
        } else {
            await fetchJson(`${API_URL}/cart`, { userId: user.id, items: [...cart, item] }, 'POST');
        }

        navigate('/cart');
        setSaving(false);
    };

    return (
        <div className="custom-order">
            {step === 'form' ? (
                <section className="custom-card">
                    <div className="imagePrice">
                        <img src={imagePrice} alt="imagePrice"/>
                    </div>
                    <h2>1. Chọn loại áo</h2>
                    <div className="custom-grid">
                        {selects.map((item) => (
                            <div key={item.label} className="field">
                                <label>{item.label}</label>
                                <select value={item.value} onChange={(e) => item.onChange(e.target.value)}>
                                    {item.options.map((o) => <option key={o.value} value={o.value}>{o.text}</option>)}
                                </select>
                            </div>
                        ))}
                        <div className="field">
                            <label>Số lượng đặt</label>
                            <input
                                type="number" min="1" value={form.quantity}
                                onChange={(e) => setForm((p) => ({ ...p, quantity: Math.max(1, Number(e.target.value) || 1) }))}
                            />
                        </div>
                    </div>

                    <div className="custom-size">
                        <h3>Số lượng theo size</h3>
                        <div className="size-row">
                            {sizes.map((s) => (
                                <div key={s} className="size-cell">
                                    <label>{s}</label>
                                    <input
                                        type="number" min="0" value={form.sizes[s]}
                                        onChange={(e) => setForm((p) => ({
                                            ...p,
                                            sizes: { ...p.sizes, [s]: Math.max(0, Number(e.target.value) || 0) },
                                        }))} required={true}/>
                                </div>
                            ))}
                        </div>
                        <p className="hint">Tổng các size phải bằng số lượng đặt trên.</p>
                        {sizeTotal > 0 && sizeTotal !== form.quantity && (
                            <span className="qty-error">
                                Vui lòng chọn đủ {form.quantity} cái (hiện có {sizeTotal} cái).
                            </span>
                        )}
                    </div>

                    <div className="custom-image">
                        <ImageUpload onImageChange={setImage} />
                    </div>

                    <div className="field full">
                        <label>Ghi chú thêm(nếu có)</label>
                        <textarea
                            value={form.note} placeholder="Ví dụ: In logo trước ngực"
                            onChange={(e) => setForm((p) => ({ ...p, note: e.target.value }))}/>
                    </div>

                    <div className="custom-actions">
                        <button type="button" onClick={() => navigate('/')}>Hủy</button>
                        <button
                            type="button"
                            onClick={() => sizeTotal > 0 && sizeTotal === form.quantity && setStep('confirm')}>
                            Tiếp tục xác nhận
                        </button>
                    </div>
                </section>
            ) : (
                <section className="custom-card">
                    <h2>2. Xác nhận đơn đặt may</h2>
                    <div className="custom-summary">
                        {summary.map(([label, val]) => (
                            <div key={String(label)}><span>{label}:</span> <b>{val}</b></div>
                        ))}
                        <div className="total"><span>Đơn giá:</span> <b>{money(unitPrice)}</b></div>
                        <div className="total"><span>Tổng tiền:</span> <b>{money(totalPrice)}</b></div>
                    </div>

                    <div className="custom-actions">
                        <button type="button" onClick={() => setStep('form')}>Sửa cấu hình</button>
                        <button type="button" onClick={add} disabled={saving}>
                            {saving ? 'Đang lưu...' : 'Xác nhận & thêm vào giỏ hàng'}
                        </button>
                    </div>
                </section>
            )}
        </div>
    );
}