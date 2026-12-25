const mongoose = require('mongoose');

// 1. KẾT NỐI MONGODB CỦA BẠN
const uri = process.env.MONGO_URI;
if (!uri) {
    throw new Error('MONGO_URI is required to seed demo data.');
}
if (process.env.NODE_ENV === 'production' || process.env.ALLOW_DEMO_SEED !== 'true') {
    throw new Error('Demo seeding is disabled unless ALLOW_DEMO_SEED=true outside production.');
}

// 2. KHUÔN ĐÚC DỮ LIỆU
const roomSchema = new mongoose.Schema({
    title: String, price: String, address: String, image: String, utilities: [String], createdAt: { type: Date, default: Date.now }
});
const Room = mongoose.model('Room', roomSchema);

const mateSchema = new mongoose.Schema({
    name: String, major: String, matchPercent: String, icon: String, avatarText: String, avatarColor: String, bio: String, traits: [String], createdAt: { type: Date, default: Date.now }
});
const Mate = mongoose.model('Mate', mateSchema);

// 3. THUẬT TOÁN TẠO 50 PHÒNG TRỌ NGẪU NHIÊN
const generateRooms = () => {
    const districts = ["Quận 4", "Quận 7", "Quận 8", "Thủ Đức", "Quận 1", "Gò Vấp", "Bình Thạnh"];
    const types = ["Phòng trọ sinh viên", "Ký túc xá cao cấp", "Phòng ban công thoáng", "Căn hộ mini", "Phòng trọ giá rẻ", "Nhà nguyên căn"];
    const allUtils = ["❄️ Điều hòa", "🛵 Để xe", "🔑 Tự do", "🌐 Wifi", "🧺 Máy giặt", "🐱 Thú cưng"];
    const images = [
        "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800",
        "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=800",
        "https://images.unsplash.com/photo-1554995207-c18c203602cb?w=800",
        "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800",
        "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=800"
    ];

    let rooms = [];
    for (let i = 1; i <= 50; i++) {
        // Random giá từ 1.5tr đến 6.5tr
        const priceNum = Math.floor(Math.random() * 50 + 15) * 100000; 
        const district = districts[Math.floor(Math.random() * districts.length)];
        
        // Random 2 đến 4 tiện ích
        const utils = allUtils.sort(() => 0.5 - Math.random()).slice(0, Math.floor(Math.random() * 3) + 2);

        rooms.push({
            title: `${types[Math.floor(Math.random() * types.length)]} siêu đẹp tại ${district}`,
            price: new Intl.NumberFormat('vi-VN').format(priceNum) + "đ",
            address: `📍 Hẻm ${Math.floor(Math.random() * 900) + 1} Đường số ${Math.floor(Math.random() * 20) + 1}, ${district}`,
            image: images[Math.floor(Math.random() * images.length)],
            utilities: utils
        });
    }
    return rooms;
};

// 4. THUẬT TOÁN TẠO 15 NGƯỜI GHÉP NGẪU NHIÊN
const generateMates = () => {
    const lastNames = ["Nguyễn", "Trần", "Lê", "Phạm", "Hoàng", "Huỳnh", "Phan", "Vũ", "Võ", "Đặng"];
    const firstNames = ["Anh", "Minh", "Khoa", "Phát", "Phương", "Lan", "Hương", "Huy", "Đạt", "Trang"];
    const majors = ["Kỹ thuật Phần mềm", "Quản trị Kinh doanh", "Marketing", "Logistics", "Thiết kế Đồ họa", "Ngôn ngữ Anh"];
    const allTraits = ["Thức khuya", "Dậy sớm", "Gọn gàng", "Nấu ăn", "Yên tĩnh"];
    const colors = ['bg-primary', 'bg-success', 'bg-danger', 'bg-warning', 'bg-info', 'bg-dark'];

    let mates = [];
    for (let i = 1; i <= 15; i++) {
        const name = `${lastNames[Math.floor(Math.random() * lastNames.length)]} ${firstNames[Math.floor(Math.random() * firstNames.length)]}`;
        const traits = allTraits.sort(() => 0.5 - Math.random()).slice(0, Math.floor(Math.random() * 3) + 2);
        
        mates.push({
            name: name,
            major: majors[Math.floor(Math.random() * majors.length)],
            matchPercent: Math.floor(Math.random() * 25 + 75) + "%", // 75% đến 99%
            icon: ["🔥", "✨", "🌟", "💡"][Math.floor(Math.random() * 4)],
            avatarText: name.split(' ').map(n => n[0]).join('').substring(0,2).toUpperCase(),
            avatarColor: colors[Math.floor(Math.random() * colors.length)],
            bio: `Chào mọi người, mình đang là sinh viên năm ${Math.floor(Math.random() * 4) + 1}. Mong muốn tìm người ở chung thân thiện, tài chính tầm ${Math.floor(Math.random() * 2) + 1.5} triệu/tháng.`,
            traits: traits
        });
    }
    return mates;
};

// 5. THỰC THI BƠM DỮ LIỆU
mongoose.connect(uri)
    .then(async () => {
        console.log("☁️ Đã kết nối MongoDB. Đang kiểm tra database demo trống...");

        const [roomCount, mateCount] = await Promise.all([
            Room.countDocuments(),
            Mate.countDocuments()
        ]);
        if (roomCount > 0 || mateCount > 0) {
            throw new Error("Demo seeding only runs when both collections are empty.");
        }

        // Bơm dữ liệu mới
        await Room.insertMany(generateRooms());
        await Mate.insertMany(generateMates());

        console.log("🎉 BÙM! Đã bơm thành công 50 Phòng trọ và 15 Người ghép vào Database!");
        process.exit(); // Tự động tắt script sau khi xong
    })
    .catch(err => {
        console.error("❌ Lỗi:", err);
        process.exit(1);
    });