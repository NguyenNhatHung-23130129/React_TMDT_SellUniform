import './About.scss';
import warehouse from '../../assets/images/warehouse.png';
import factory from '../../assets/images/factory.png';

export default function About() {
    return (
        <main className="about">
            <section className="hero">
                <div className="wrap grid-2">
                    <div>
                        <span className="eyebrow">GIẢI PHÁP ĐỒNG PHỤC TOÀN DIỆN</span>
                        <h1>Hệ Sinh Thái Đồng Phục Có Sẵn Số 1 Việt Nam</h1>
                        <p>Xóa bỏ hoàn toàn thời gian chờ đợi may đo 15–30 ngày truyền thống. VIETUNIFORM Store sở hữu kho dự trữ khổng lồ, sẵn sàng đóng gói xuất xưởng và giao ngay hàng chục nghìn áo chuẩn nhận diện trong 24 giờ.</p>
                        <div className="actions">
                            <a href="/products" className="btn primary">Khám Phá Kho Đồng Phục Ngay <i className="fa-solid fa-arrow-right" /></a>
                        </div>
                    </div>
                    <div className="hero-img">
                        <img src={warehouse} alt="Kho hàng VIETUNIFORM" />
                    </div>
                </div>
            </section>

            <section className="standards">
                <div className="wrap">
                    <div className="heading">
                        <span className="eyebrow">TIÊU CHUẨN VẬN HÀNH KHẮT KHE</span>
                        <h2>4 Trụ Cột Khẳng Định Giá Trị Cốt Lõi</h2>
                    </div>
                    <div className="grid-4">
                        <article className="card">
                            <div className="icon"><i className="fa-solid fa-boxes-stacked" /></div>
                            <span className="tag blue">Sẵn Kho Tuyệt Đối</span>
                            <h3>100% Sẵn Kho &gt; 100.000 SP</h3>
                            <p>Tập trung sản xuất cùng công nghiệp hàng loạt trước. Bỏ hoàn toàn cơ chế nhận đo riêng lẻ để đảm bảo luôn có sẵn đủ mẫu, đủ màu cho đơn hàng từ 5 đến 5.000 áo.</p>
                            <div className="card-foot"><i className="fa-solid fa-check" />Không cần đợi 20 ngày may</div>
                        </article>
                        <article className="card">
                            <div className="icon"><i className="fa-solid fa-ruler-combined" /></div>
                            <span className="tag blue">Thông Số Tiêu Chuẩn</span>
                            <h3>Chuẩn Form Dáng Châu Á</h3>
                            <p>Bảng thông số kỹ thuật được nghiên cứu kỹ lưỡng qua dữ liệu thể hình của hơn 100.000 người lao động Việt Nam. Dải size đầy đủ chuẩn xác từ S đến 3XL.</p>
                            <div className="card-foot"><i className="fa-solid fa-check" />Độ vừa vặn lên tới 98%</div>
                        </article>
                        <article className="card">
                            <div className="icon"><i className="fa-solid fa-leaf" /></div>
                            <span className="tag blue">Vải Sinh Học Cao Cấp</span>
                            <h3>Tiêu Chuẩn Oeko-Tex Kháng Khuẩn</h3>
                            <p>Chất liệu vải Kate Mỹ, Cotton Compact, Spandex co giãn 4 chiều đạt chứng nhận quốc tế, không chứa Formaldehyde, thoáng mát, bền màu qua 200 lần giặt.</p>
                            <div className="card-foot"><i className="fa-solid fa-check" />An toàn tuyệt đối cho da</div>
                        </article>
                        <article className="card">
                            <div className="icon"><i className="fa-solid fa-rotate" /></div>
                            <span className="tag green">Bảo Vệ Khách Hàng</span>
                            <h3>Đổi Size Miễn Phí 30 Ngày</h3>
                            <p>Cam kết mang lại sự an tâm tuyệt đối: đổi bù kích thước tận văn phòng trong 30 ngày nếu nhận sự mặc không vừa vẫn không phát sinh thêm chi phí.</p>
                            <div className="card-foot"><i className="fa-solid fa-check" />Đổi trả tận nơi không chờ đợi</div>
                        </article>
                    </div>
                </div>
            </section>

            <section id="warehouse" className="factory">
                <div className="wrap">
                    <span className="eyebrow">NĂNG LỰC HẬU CẦN THỰC TẾ</span>
                    <h2>Cận Cảnh Tổng Kho &amp; Dây Chuyền Xuất Hàng</h2>
                    <div className="factory-box">
                        <img src={factory} alt="Dây chuyền kiểm định và sản xuất" />
                    </div>
                </div>
            </section>

            <section className="partners">
                <div className="wrap">
                    <div className="heading">
                        <span className="eyebrow">ĐỒNG HÀNH CÙNG SỰ PHÁT TRIỂN CỦA DOANH NGHIỆP</span>
                        <h2>Đối Tác Khách Hàng &amp; Chứng Chỉ Quốc Tế</h2>
                    </div>
                    <div className="grid-6">
                        <div className="partner">VINCORP</div>
                        <div className="partner">F&amp;B HOLDINGS</div>
                        <div className="partner">TECHCOM GROUP</div>
                        <div className="partner">MEDICARE VN</div>
                        <div className="partner">LOGIX VIETNAM</div>
                        <div className="partner">ECO PHARMA</div>
                    </div>
                </div>
            </section>

            <section className="cta">
                <div className="wrap">
                    <div className="cta-box">
                        <span className="badge">KHÔNG CẦN CHỜ ĐỢI</span>
                        <h2>Sẵn Sàng Nhận Đồng Phục<br />Ngay Hôm Nay?</h2>
                        <div className="actions center">
                            <a href="/products" className="btn primary">Khám Phá Kho Đồng Phục Ngay <i className="fa-solid fa-cart-shopping" /></a>
                            <a href="tel:19008888" className="btn dark"><i className="fa-solid fa-phone" /> Hotline Cấp Tốc: 1900 8888</a>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}