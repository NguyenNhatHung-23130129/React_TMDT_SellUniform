export const tabs = [
    { id: 0, title: 'Tất cả' },
    { id: 1, title: 'Áo Polo' },
    { id: 2, title: 'Sơ Mi Công Sở' },
    { id: 3, title: 'Y Tế & Scrubs' },
    { id: 4, title: 'Tạp Dề & Bếp' },
    { id: 5, title: 'Đồ Kaki' },
];

export const sizes = ['S', 'M', 'L', 'XL', '2XL', '3XL', 'Free Size'];

export const basePrices: Record<string, number> = {
    'Áo Polo': 120000,
    'Áo thun cổ tròn': 90000,
    'Áo thun cổ tim': 95000,
    'Sơ mi': 150000,
    'Sơ mi tay ngắn': 130000,
    'Sơ mi tay dài': 160000,
    'Áo khoác đồng phục': 220000,
    'Áo khoác gió': 180000,
    'Áo Hoodie': 200000,
    'Áo lớp': 170000,
};

export const productTypes = Object.keys(basePrices);
export const fabrics = ['Cotton', 'CVC', 'Polyester', 'Lụa', 'Kate'];
export const printingMethods = ['in', 'thêu'] as const;
export const colorsObj = [
    { value: '#000000', label: 'Đen' },
    { value: '#ffffff', label: 'Trắng' },
    { value: '#808080', label: 'Xám' },
    { value: '#ff0000', label: 'Đỏ' },
    { value: '#008000', label: 'Xanh lá' },
    { value: '#0000ff', label: 'Xanh dương' },
    { value: '#ffd700', label: 'Vàng' },
];
export const imageUrl =
    'https://static.vecteezy.com/system/resources/thumbnails/049/932/193/small_2x/basic-slim-fit-polo-shirt-with-collar-half-zipper-at-center-front-short-sleeve-and-straight-cut-hem-rib-collar-and-cuff-front-and-back-sketch-free-vector.jpg';

export const colors = ['#1E1B18', '#FFFAFF', '#0A2463', '#3E92CC', '#D8315B', '#00DB72', '#F91E36', '#888888'];