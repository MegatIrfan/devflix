/**
 * DevFlix Cinema TV Application Logic
 * Interactive Movie & TV Browser with Geist Font, Preview Modal & Recommendations First,
 * Live Video Background Hover Preview, Country & Genre Filtering, Sorting & Multi-Server Playback
 */

// Global Bulletproof Fallback Poster Generator
function getFallbackPoster(title, year) {
    const safeTitle = (title || 'Movie').replace(/[<>&"]/g, '');
    const safeYear = (year || '2024').replace(/[<>&"]/g, '');
    const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450">
        <defs>
            <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#222222"/>
                <stop offset="100%" stop-color="#0c0c0c"/>
            </linearGradient>
            <linearGradient id="redG" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#e50914"/>
                <stop offset="100%" stop-color="#990000"/>
            </linearGradient>
        </defs>
        <rect width="300" height="450" fill="url(#bg)"/>
        <rect x="20" y="20" width="38" height="38" rx="8" fill="url(#redG)"/>
        <text x="39" y="46" font-family="-apple-system, sans-serif" font-weight="900" font-size="22" fill="#ffffff" text-anchor="middle">D</text>
        <circle cx="150" cy="195" r="34" fill="rgba(255,255,255,0.08)"/>
        <polygon points="144,182 163,195 144,208" fill="#ffffff"/>
        <text x="150" y="295" font-family="-apple-system, sans-serif" font-weight="700" font-size="18" fill="#ffffff" text-anchor="middle">
            <tspan x="150" dy="0">${safeTitle.length > 20 ? safeTitle.substring(0, 18) + '...' : safeTitle}</tspan>
            <tspan x="150" dy="26" font-size="14" fill="#a3a3a3">${safeYear}</tspan>
        </text>
    </svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.trim());
}

// Multi-Tiered Image Error Handler (Metahub CDN -> SVG Fallback)
window.handleImgError = function(img) {
    if (!img) return;
    const stage = parseInt(img.dataset.stage || '0', 10);
    const id = img.dataset.id;
    const title = decodeURIComponent(img.dataset.title || 'Movie');
    const year = img.dataset.year || '';

    if (stage === 0 && id && id.startsWith('tt') && !img.src.includes('images.metahub.space')) {
        img.dataset.stage = '1';
        img.src = `https://images.metahub.space/poster/medium/${id}/img`;
        return;
    }

    img.dataset.stage = '2';
    img.onerror = null;
    img.src = getFallbackPoster(title, year);
};

function getBestPosterUrl(item) {
    if (item.poster && item.poster.startsWith('http')) return item.poster;
    if (item.id && item.id.startsWith('tt')) return `https://images.metahub.space/poster/medium/${item.id}/img`;
    return getFallbackPoster(item.title, item.year);
}

function shuffleArray(array) {
    const arr = [...(array || [])];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// MALAYSIA & NUSANTARA CINEMA BLOCKBUSTERS COLLECTION
const MALAYSIA_CINEMA_COLLECTION = [
    { id: 'tt11347146', moviedb_id: 988595, title: 'Mat Kilau: Kebangkitan Pahlawan', type: 'movie', year: '2022', country: 'Malaysia', genres: 'Action, Adventure, Drama', matchScore: 99, match: '99% Match', duration: '1h 58m', age: '13+', trailerKey: 'h1vfzjY5LXs', overview: 'Kisah kebangkitan pahlawan Melayu Mat Kilau bersama para sahabatnya menentang penjajahan British demi mempertahankan maruah bangsa dan agama di Tanah Melayu.' },
    { id: 'tt31908752', title: 'Sheriff: Narko Integriti', type: 'movie', year: '2024', country: 'Malaysia', genres: 'Action, Crime, Mystery', matchScore: 99, match: '99% Match', duration: '2h 12m', age: '18+', trailerKey: 'Y7vDskk7PqE', overview: 'Sheriffuddin, pegawai polis dari Jabatan Integriti dihantar untuk menyiasat kes Meth Killer di bawah Jabatan Narkotik yang diketuai oleh Nazri.' },
    { id: 'tt30253785', title: 'Pendekar Awang: Darah Indera Gajah', type: 'movie', year: '2024', country: 'Malaysia', genres: 'Action, Adventure, Drama', matchScore: 98, match: '98% Match', duration: '1h 55m', age: '13+', trailerKey: 'NlE5d334KqY', overview: 'Pendekar Awang bersama para pejuang gagah berani mempertahankan laluan rahsia pahlawan Pahang daripada jerangkap maut tentera penjajah British.' },
    { id: 'tt5132854', title: 'Polis Evo', type: 'movie', year: '2015', country: 'Malaysia', genres: 'Action, Comedy, Crime', matchScore: 98, match: '98% Match', duration: '2h 00m', age: '16+', trailerKey: 'Gg4P2K_Ff4w', overview: 'Dua anggota polis yang berbeza perwatakan berganding bahu dalam misi berbahaya membanteras sindiket dadah terbesar di Terengganu.' },
    { id: 'tt8369678', title: 'Polis Evo 2', type: 'movie', year: '2018', country: 'Malaysia', genres: 'Action, Crime, Thriller', matchScore: 97, match: '97% Match', duration: '2h 05m', age: '18+', overview: 'Inspektor Sani dan Khai berdepan dengan pengganas ekstremis yang menawan sebuah perkampungan pulau terpencil.' },
    { id: 'tt27771775', title: 'Polis Evo 3', type: 'movie', year: '2023', country: 'Malaysia', genres: 'Action, Comedy, Crime', matchScore: 98, match: '98% Match', duration: '2h 01m', age: '16+', overview: 'Inspektor Khai dan Sani kembali dalam operasi memburu pakar letupan dan musuh masa lampau yang mengancam keselamatan bandaraya.' },
    { id: 'tt9063106', title: 'PASKAL: The Movie', type: 'movie', year: '2018', country: 'Malaysia', genres: 'Action, Drama, Thriller', matchScore: 99, match: '99% Match', duration: '1h 55m', age: '16+', trailerKey: 'qH62UvU8r5g', overview: 'Diinspirasikan daripada kisah benar unit elit Pasukan Khas Laut (PASKAL) Tentera Laut Diraja Malaysia dalam misi menyelamatkan kapal tangki MV Bunga Laurel daripada lanun Somalia.' },
    { id: 'tt22024396', title: 'MALBATT: Misi Bakara', type: 'movie', year: '2023', country: 'Malaysia', genres: 'Action, Drama, War', matchScore: 98, match: '98% Match', duration: '2h 10m', age: '16+', trailerKey: '8Y7fW2aC4j4', overview: 'Kisah wira sebenar Batalion Malaysia (MALBATT) yang menyelamatkan tentera elit US Rangers yang terperangkap di Pasar Bakara, Mogadishu pada tahun 1993.' },
    { id: 'tt14571464', title: 'Air Force The Movie: Selagi Bernyawa', type: 'movie', year: '2022', country: 'Malaysia', genres: 'Action, Drama, War', matchScore: 98, match: '98% Match', duration: '1h 43m', age: '13+', overview: 'Pasukan khas PASKAU terperangkap di zon perang Namburi dan skuadron TUDM melancarkan misi menyelamat yang penuh mendebarkan.' },
    { id: 'tt11194492', title: 'Wira', type: 'movie', year: '2019', country: 'Malaysia', genres: 'Action, Drama', matchScore: 97, match: '97% Match', duration: '1h 49m', age: '18+', overview: 'Bekas komando tentera pulang ke kampung halamannya untuk menyelamatkan adik dan keluarganya daripada cengkaman gengster kejam.' },
    { id: 'tt27162200', title: 'The Experts', type: 'movie', year: '2024', country: 'Malaysia', genres: 'Action, Comedy, Crime', matchScore: 97, match: '97% Match', duration: '2h 02m', age: '13+', overview: 'Lima beradik pakar rompakan terpaksa bersatu kembali untuk satu misi rompakan berisiko tinggi demi melindungi keluarga mereka.' },
    { id: 'tt1877531', title: 'KL Gangster', type: 'movie', year: '2011', country: 'Malaysia', genres: 'Action, Crime', matchScore: 98, match: '98% Match', duration: '1h 23m', age: '18+', overview: 'Malik dibebaskan dari penjara dan berhasrat meninggalkan dunia hitam, tetapi dicabar oleh Shark yang mahu menjadi raja kongsi gelap KL.' },
    { id: 'tt2284988', title: 'KL Gangster 2', type: 'movie', year: '2013', country: 'Malaysia', genres: 'Action, Crime', matchScore: 97, match: '97% Match', duration: '1h 58m', age: '18+', overview: 'Prequel kepada KL Gangster yang menceritakan bagaimana Malik dan adiknya Jai terjebak dalam kancah dunia samseng Kuala Lumpur.' },
    { id: 'tt1233261', title: 'Evolusi KL Drift', type: 'movie', year: '2008', country: 'Malaysia', genres: 'Action', matchScore: 96, match: '96% Match', duration: '1h 35m', age: '16+', overview: 'Persaingan perlumbaan drift jalanan antara Zack dan Sham yang dicemari pengaruh dadah dan permusuhan Feroz.' },
    { id: 'tt4568478', title: 'Tombiruo: Penunggu Rimba', type: 'movie', year: '2017', country: 'Malaysia', genres: 'Action, Drama, Fantasy', matchScore: 97, match: '97% Match', duration: '1h 55m', age: '16+', overview: 'Ejim, seorang lelaki bertopeng yang digelar penunggu rimba, bangkit menuntut bela atas kematian bapanya di hutan belantara Sabah.' },
    { id: 'tt5584514', title: 'Munafik', type: 'movie', year: '2016', country: 'Malaysia', genres: 'Horror, Mystery, Thriller', matchScore: 97, match: '97% Match', duration: '1h 44m', age: '18+', overview: 'Ustaz Adam, seorang pengamal perubatan Islam, bergelut dengan trauma kematian isterinya semasa merawat seorang wanita yang dirasuk entiti iblis jahat.' },
    { id: 'tt8266228', title: 'Munafik 2', type: 'movie', year: '2018', country: 'Malaysia', genres: 'Horror, Mystery, Thriller', matchScore: 98, match: '98% Match', duration: '1h 50m', age: '18+', overview: 'Ustaz Adam berdepan dengan lelaki misteri bernama Abuja yang mengajar fahaman sesat dan mengamalkan ilmu hitam di sebuah kampung terpencil.' },
    { id: 'tt1830950', title: 'Khurafat: Perjanjian Syaitan', type: 'movie', year: '2011', country: 'Malaysia', genres: 'Horror, Mystery', matchScore: 97, match: '97% Match', duration: '1h 24m', age: '18+', overview: 'Kisah perjanjian syaitan dan ilmu sihir yang memporak-perandakan kehidupan Johan dan isterinya Aishah.' },
    { id: 'tt1013745', title: 'Jangan Pandang Belakang', type: 'movie', year: '2007', country: 'Malaysia', genres: 'Horror, Mystery', matchScore: 97, match: '97% Match', duration: '1h 45m', age: '18+', overview: 'Dharma menyiasat punca misteri kematian tunangnya Rose dan menemui sebuah botol saka berpenunggu di rumah usang.' },
    { id: 'tt1920831', title: 'Karak', type: 'movie', year: '2011', country: 'Malaysia', genres: 'Horror, Thriller', matchScore: 96, match: '96% Match', duration: '1h 30m', age: '18+', overview: 'Empat sekawan yang terperangkap dalam kesesakan lebuh raya Karak membuat keputusan menggunakan jalan lama yang penuh misteri seram.' },
    { id: 'tt9777598', title: 'Misteri Dilaila', type: 'movie', year: '2019', country: 'Malaysia', genres: 'Mystery, Thriller', matchScore: 96, match: '96% Match', duration: '1h 22m', age: '16+', overview: 'Jefri dan Dilaila bercuti di Bukit Fraser, namun Dilaila hilang secara misteri sebelum seorang wanita lain muncul mendakwa dirinya Dilaila.' },
    { id: 'tt8828062', title: 'Hantu Kak Limah', type: 'movie', year: '2018', country: 'Malaysia', genres: 'Comedy, Horror', matchScore: 97, match: '97% Match', duration: '1h 50m', age: '13+', overview: 'Kekecohan melanda Kampung Pisang apabila roh Kak Limah mula menghantui penduduk kampung selepas kematiannya yang penuh misteri.' },
    { id: 'tt1797451', title: 'Hantu Kak Limah Balik Rumah', type: 'movie', year: '2010', country: 'Malaysia', genres: 'Comedy, Horror', matchScore: 97, match: '97% Match', duration: '1h 47m', age: '13+', overview: 'Husin pulang ke Kampung Pisang dan mendapati penduduk kampung panik dengan khabar angin Kak Limah telah menjadi hantu.' },
    { id: 'tt27445004', title: 'Abang Adik', type: 'movie', year: '2023', country: 'Malaysia', genres: 'Drama, Crime', matchScore: 99, match: '99% Match', duration: '1h 55m', age: '16+', overview: 'Dua orang anak yatim tanpa kewarganegaraan berjuang meneruskan kehidupan di lorong-lorong gelap Pudu, Kuala Lumpur, mengikat kasih sayang persaudaraan yang luar biasa.' },
    { id: 'tt5423310', title: 'Ola Bola', type: 'movie', year: '2016', country: 'Malaysia', genres: 'Drama, Sport', matchScore: 98, match: '98% Match', duration: '2h 21m', age: 'All', overview: 'Kisah benar inspirasi pasukan bola sepak kebangsaan Malaysia yang berjuang menyatukan perbezaan kaum demi melayakkan diri ke Sukan Olimpik Moscow 1980.' },
    { id: 'tt3144678', title: 'The Journey', type: 'movie', year: '2014', country: 'Malaysia', genres: 'Comedy, Drama', matchScore: 98, match: '98% Match', duration: '1h 44m', age: 'All', overview: 'Seorang bapa tradisional Cina mengembara bersama bakal menantu Mat Salleh ke seluruh Malaysia untuk menghantar kad jemputan kahwin.' },
    { id: 'tt1508322', title: 'Papadom', type: 'movie', year: '2009', country: 'Malaysia', genres: 'Comedy, Drama, Family', matchScore: 97, match: '97% Match', duration: '1h 50m', age: 'All', overview: 'Seorang bapa pengusaha nasi kandar yang terlalu melindungi anak perempuannya sanggup bekerja di kantin universiti untuk mengawasinya.' },
    { id: 'tt11388746', title: 'Ejen Ali: The Movie', type: 'movie', year: '2019', country: 'Malaysia', genres: 'Animation, Action, Sci-Fi', matchScore: 99, match: '99% Match', duration: '1h 37m', age: 'All', overview: 'Ali menghadapi dilema apabila M.A.T.A. mula menggunakan teknologi baharu NIKI, mencabar kesetiaannya sebagai ejen rahsia Cyberaya.' },
    { id: 'tt10419266', title: 'BoBoiBoy Movie 2', type: 'movie', year: '2019', country: 'Malaysia', genres: 'Animation, Action, Adventure', matchScore: 98, match: '98% Match', duration: '1h 57m', age: 'All', overview: 'BoBoiBoy dan rakan-rakannya berhadapan dengan musuh purba bernama Retak\'ka yang mahu merampas semula kuasa elemental purba.' },
    { id: 'tt24225212', title: 'Mechamato Movie', type: 'movie', year: '2022', country: 'Malaysia', genres: 'Animation, Action, Sci-Fi', matchScore: 98, match: '98% Match', duration: '2h 02m', age: 'All', overview: 'Amato secara tidak sengaja bertemu dengan MechaBot, robot berkuasa yang mampu menukar objek harian menjadi alat canggih berteknologi tinggi.' },
    { id: 'tt1483348', title: 'Cicak-Man', type: 'movie', year: '2006', country: 'Malaysia', genres: 'Action, Comedy, Sci-Fi', matchScore: 96, match: '96% Match', duration: '1h 42m', age: 'All', overview: 'Hairi secara tidak sengaja tertelan cicak yang dicemari virus saintifik dan bertukar menjadi adiwira pembela Kota Metrofulus.' },
    { id: 'tt0486790', title: 'Gol & Gincu', type: 'movie', year: '2005', country: 'Malaysia', genres: 'Comedy, Drama, Romance', matchScore: 96, match: '96% Match', duration: '1h 41m', age: '13+', overview: 'Putri menubuhkan pasukan futsal wanita bersama rakan-rakannya semata-mata untuk memikat kembali bekas teman lelakinya.' },
    { id: 'tt2180470', title: 'Songlap', type: 'movie', year: '2011', country: 'Malaysia', genres: 'Action, Crime, Drama', matchScore: 97, match: '97% Match', duration: '1h 38m', age: '18+', overview: 'Dua adik-beradik Am dan Ad terjebak dalam sindiket pemerdagangan bayi haram di lorong-lorong kelam kota raya.' },
    { id: 'tt5797374', title: 'Pekak', type: 'movie', year: '2016', country: 'Malaysia', genres: 'Drama, Romance', matchScore: 96, match: '96% Match', duration: '1h 38m', age: '18+', overview: 'Uda, seorang pengedar dadah pekak, jatuh cinta pada Dara, seorang pelajar sekolah liar, dan berhasrat menjalani pembedahan koklea untuk mendengar suaranya.' },
    { id: 'tt0862930', title: 'Dukun', type: 'movie', year: '2018', country: 'Malaysia', genres: 'Crime, Horror, Mystery', matchScore: 96, match: '96% Match', duration: '1h 48m', age: '18+', overview: 'Penyiasatan pembunuhan ahli politik membawa peguam Karim bersemuka dengan Diana Dahlan, seorang dukun wanita misteri yang mengamalkan ilmu hitam berdarah.' },
    { id: 'tt24581070', title: 'Coast Guard Malaysia: Ops Helang', type: 'movie', year: '2023', country: 'Malaysia', genres: 'Action, Thriller', matchScore: 96, match: '96% Match', duration: '2h 10m', age: '16+', overview: 'Pegawai Pasukan Khas Maritim berjuang menyelamatkan keluarga dan tetamu majlis perkahwinannya yang ditawan pengganas laut.' },
    { id: 'tt30934279', title: 'Rain Town', type: 'movie', year: '2024', country: 'Malaysia', genres: 'Drama, Family', matchScore: 96, match: '96% Match', duration: '1h 56m', age: 'All', overview: 'Kisah sebuah keluarga berbilang budaya di Taiping yang berdepan ujian kekeluargaan dan impian hidup yang bertembung.' }
];

// K-DRAMA & KOREAN CINEMA COLLECTION
const KOREAN_DRAMAS_COLLECTION = [
    { id: 'tt10919420', title: 'Squid Game', type: 'series', year: '2021', country: 'Korea', genres: 'Action, Drama, Mystery', matchScore: 99, match: '99% Match', duration: '2 Seasons', age: '18+', overview: 'Hundreds of cash-strapped players accept a strange invitation to compete in children\'s games with deadly high stakes.' },
    { id: 'tt14169960', title: 'All of Us Are Dead', type: 'series', year: '2022', country: 'Korea', genres: 'Action, Drama, Horror', matchScore: 98, match: '98% Match', duration: '1 Season', age: '18+', overview: 'A high school becomes ground zero for a zombie virus outbreak. Trapped students must fight their way out.' },
    { id: 'tt16345474', title: 'The Glory', type: 'series', year: '2022', country: 'Korea', genres: 'Drama, Mystery, Thriller', matchScore: 99, match: '99% Match', duration: '1 Season', age: '18+', overview: 'A woman lives for revenge against her childhood bullies who destroyed her life.' },
    { id: 'tt10850932', title: 'Crash Landing on You', type: 'series', year: '2019', country: 'Korea', genres: 'Comedy, Drama, Romance', matchScore: 98, match: '98% Match', duration: '1 Season', age: '16+', overview: 'A South Korean heiress accidentally paraglides into North Korea and into the life of an army officer.' },
    { id: 'tt13433802', title: 'Vincenzo', type: 'series', year: '2021', country: 'Korea', genres: 'Action, Comedy, Crime', matchScore: 97, match: '97% Match', duration: '1 Season', age: '16+', overview: 'During a visit to his motherland, a Korean-Italian mafia lawyer gives an unrivaled conglomerate a taste of its own medicine.' },
    { id: 'tt11612120', title: 'Sweet Home', type: 'series', year: '2020', country: 'Korea', genres: 'Action, Drama, Horror', matchScore: 96, match: '96% Match', duration: '3 Seasons', age: '18+', overview: 'As humans turn into savage monsters, one troubled teen and his apartment neighbors fight to survive.' },
    { id: 'tt7053188', title: 'Kingdom', type: 'series', year: '2019', country: 'Korea', genres: 'Action, Drama, Horror', matchScore: 98, match: '98% Match', duration: '2 Seasons', age: '18+', overview: 'While strange rumors about their ill King grip a kingdom, the crown prince must face a mysterious plague.' },
    { id: 'tt5994364', title: 'Goblin (Guardian)', type: 'series', year: '2016', country: 'Korea', genres: 'Drama, Fantasy, Romance', matchScore: 98, match: '98% Match', duration: '1 Season', age: '16+', overview: 'An immortal goblin seeks a human bride to end his cursed life, encountering a grim reaper.' },
    { id: 'tt4927092', title: 'Descendants of the Sun', type: 'series', year: '2016', country: 'Korea', genres: 'Action, Comedy, Drama', matchScore: 97, match: '97% Match', duration: '1 Season', age: '16+', overview: 'A love story between Captain Yoo Shi Jin of South Korean Special Forces and Doctor Kang Mo Yeon.' },
    { id: 'tt29583707', title: 'My Demon', type: 'series', year: '2023', country: 'Korea', genres: 'Comedy, Drama, Fantasy', matchScore: 96, match: '96% Match', duration: '1 Season', age: '16+', overview: 'A pitiless demon becomes powerless after getting entangled with an icy heiress.' },
    { id: 'tt21609352', title: 'Moving', type: 'series', year: '2023', country: 'Korea', genres: 'Action, Adventure, Fantasy', matchScore: 99, match: '99% Match', duration: '1 Season', age: '18+', overview: 'Children with secret superhuman powers and their parents with painful pasts face enormous looming perils.' },
    { id: 'tt11239560', title: 'Itaewon Class', type: 'series', year: '2020', country: 'Korea', genres: 'Drama, Romance', matchScore: 97, match: '97% Match', duration: '1 Season', age: '16+', overview: 'An ex-con and his friends fight to make their ambitious dreams for their street bar a reality.' },
    { id: 'tt27587845', title: 'Queen of Tears', type: 'series', year: '2024', country: 'Korea', genres: 'Comedy, Drama, Romance', matchScore: 98, match: '98% Match', duration: '1 Season', age: '16+', overview: 'The queen of department stores and the prince of supermarkets weather a marital crisis until love miraculously begins to bloom again.' },
    { id: 'tt5342392', title: 'Signal', type: 'series', year: '2016', country: 'Korea', genres: 'Crime, Drama, Mystery', matchScore: 98, match: '98% Match', duration: '1 Season', age: '16+', overview: 'Detectives from the present and a detective from the past communicate via walkie-talkie to solve unsolved crimes.' },
    { id: 'tt10220588', title: 'Hotel Del Luna', type: 'series', year: '2019', country: 'Korea', genres: 'Action, Comedy, Drama', matchScore: 97, match: '97% Match', duration: '1 Season', age: '16+', overview: 'A supernatural hotel caters only to ghosts before they move on to the afterlife.' },
    { id: 'tt13309062', title: 'True Beauty', type: 'series', year: '2020', country: 'Korea', genres: 'Comedy, Drama, Romance', matchScore: 96, match: '96% Match', duration: '1 Season', age: '13+', overview: 'A high school girl masters the art of makeup to hide her bare face and conquer insecurity.' },
    { id: 'tt20869502', title: 'Extraordinary Attorney Woo', type: 'series', year: '2022', country: 'Korea', genres: 'Drama, Law', matchScore: 98, match: '98% Match', duration: '1 Season', age: '16+', overview: 'A brilliant young attorney with Asperger\'s syndrome tackles challenges in the courtroom and beyond.' },
    { id: 'tt17013898', title: 'Twenty-Five Twenty-One', type: 'series', year: '2022', country: 'Korea', genres: 'Drama, Romance', matchScore: 97, match: '97% Match', duration: '1 Season', age: '16+', overview: 'In a time when dreams seem out of reach, a teen fencer pursues big ambitions and meets a hardworking young man.' },
    { id: 'tt18274648', title: 'Business Proposal', type: 'series', year: '2022', country: 'Korea', genres: 'Comedy, Romance', matchScore: 97, match: '97% Match', duration: '1 Season', age: '16+', overview: 'An employee goes on a blind date in her friend\'s place to scare the guy away, only to find he is her CEO.' },
    { id: 'tt6751668', title: 'Parasite', type: 'movie', year: '2019', country: 'Korea', genres: 'Drama, Thriller, Comedy', matchScore: 99, match: '99% Match', duration: '2h 12m', age: '16+', overview: 'Greed and class discrimination threaten the newly formed relationship between the wealthy Park family and the destitute Kim clan.' },
    { id: 'tt5700672', title: 'Train to Busan', type: 'movie', year: '2016', country: 'Korea', genres: 'Action, Horror, Thriller', matchScore: 98, match: '98% Match', duration: '1h 58m', age: '18+', overview: 'While a zombie virus breaks out in South Korea, passengers struggle to survive on the train from Seoul to Busan.' },
    { id: 'tt27829144', title: 'Exhuma', type: 'movie', year: '2024', country: 'Korea', genres: 'Horror, Mystery, Thriller', matchScore: 97, match: '97% Match', duration: '2h 14m', age: '18+', overview: 'The process of excavating an ominous grave unleashes dreadful consequences buried underneath.' }
];

// LATEST 2025 - 2026 BLOCKBUSTER RELEASES
const LATEST_2026_MOVIES = [
    {
        id: 'tt21361444',
        title: 'Avengers: Secret Wars',
        type: 'movie',
        year: '2026',
        country: 'USA',
        matchScore: 99,
        match: '99% Match',
        duration: '2h 55m',
        age: '16+',
        genres: 'Action, Adventure, Sci-Fi',
        trailerKey: 'hA6hldpSTCQ',
        poster: 'https://images.metahub.space/poster/medium/tt21361444/img',
        background: 'https://images.metahub.space/background/medium/tt21361444/img',
        overview: 'Earth\'s mightiest heroes join forces across multiple realities in the climactic showdown across the Marvel Multiverse.'
    },
    {
        id: 'tt9218128',
        title: 'Gladiator II',
        type: 'movie',
        year: '2024',
        country: 'USA',
        matchScore: 98,
        match: '98% Match',
        duration: '2h 28m',
        age: '18+',
        genres: 'Action, Adventure, Drama',
        trailerKey: '4rgYUipGJNo',
        poster: 'https://images.metahub.space/poster/medium/tt9218128/img',
        background: 'https://images.metahub.space/background/medium/tt9218128/img',
        overview: 'Years after witnessing the death of Maximus, Lucius must enter the Colosseum after his home is conquered by tyrannical Roman emperors.'
    },
    {
        id: 'tt1757678',
        title: 'Avatar: Fire and Ash',
        type: 'movie',
        year: '2025',
        country: 'USA',
        matchScore: 99,
        match: '99% Match',
        duration: '3h 10m',
        age: '13+',
        genres: 'Action, Adventure, Fantasy',
        trailerKey: 'd9MyW72ELq0',
        poster: 'https://images.metahub.space/poster/medium/tt1757678/img',
        background: 'https://images.metahub.space/background/medium/tt1757678/img',
        overview: 'Jake Sully and Neytiri encounter an aggressive, volcanic clan of Na\'vi known as the Ash People on Pandora.'
    },
    {
        id: 'tt22084616',
        title: 'Spider-Man 4',
        type: 'movie',
        year: '2026',
        country: 'USA',
        matchScore: 98,
        match: '98% Match',
        duration: '2h 20m',
        age: '13+',
        genres: 'Action, Adventure, Sci-Fi',
        trailerKey: '73_1biulkYk',
        poster: 'https://images.metahub.space/poster/medium/tt22084616/img',
        background: 'https://images.metahub.space/background/medium/tt22084616/img',
        overview: 'Peter Parker navigates a new era of street-level threats in New York City with unexpected allies.'
    },
    {
        id: 'tt19850008',
        title: 'The Batman Part II',
        type: 'movie',
        year: '2026',
        country: 'USA',
        matchScore: 99,
        match: '99% Match',
        duration: '2h 50m',
        age: '18+',
        genres: 'Action, Crime, Drama',
        trailerKey: 'mqqft2x_Aa4',
        poster: 'https://images.metahub.space/poster/medium/tt19850008/img',
        background: 'https://images.metahub.space/background/medium/tt19850008/img',
        overview: 'Bruce Wayne delves deeper into Gotham\'s corrupted underworld as new criminal masterminds emerge from the shadows.'
    },
    {
        id: 'tt9603208',
        title: 'Mission: Impossible - The Final Reckoning',
        type: 'movie',
        year: '2025',
        country: 'USA',
        matchScore: 98,
        match: '98% Match',
        duration: '2h 45m',
        age: '16+',
        genres: 'Action, Adventure, Thriller',
        trailerKey: 'YoHD9XEInc0',
        poster: 'https://images.metahub.space/poster/medium/tt9603208/img',
        background: 'https://images.metahub.space/background/medium/tt9603208/img',
        overview: 'Ethan Hunt and his IMF team embark on their ultimate mission to stop the omnipotent Entity once and for all.'
    },
    {
        id: 'tt13186482',
        title: 'Mufasa: The Lion King',
        type: 'movie',
        year: '2024',
        country: 'USA',
        matchScore: 97,
        match: '97% Match',
        duration: '1h 58m',
        age: 'PG',
        genres: 'Adventure, Animation, Drama',
        trailerKey: 'YoHD9XEInc0',
        poster: 'https://images.metahub.space/poster/medium/tt13186482/img',
        background: 'https://images.metahub.space/background/medium/tt13186482/img',
        overview: 'Rafiki recounts the legendary rise of Mufasa, an orphaned cub who became the beloved king of the Pride Lands.'
    },
    {
        id: 'tt14513804',
        title: 'Captain America: Brave New World',
        type: 'movie',
        year: '2025',
        country: 'USA',
        matchScore: 97,
        match: '97% Match',
        duration: '2h 15m',
        age: '13+',
        genres: 'Action, Adventure, Sci-Fi',
        trailerKey: 'YoHD9XEInc0',
        poster: 'https://images.metahub.space/poster/medium/tt14513804/img',
        background: 'https://images.metahub.space/background/medium/tt14513804/img',
        overview: 'Sam Wilson finds himself in the middle of an international incident following a meeting with the newly elected U.S. President.'
    }
];

// 1. TOP 10 RANKED MOVIES TODAY (Numbered 1 - 10)
const NETFLIX_TOP_10 = [
    {
        id: 'tt6263850',
        title: 'Deadpool & Wolverine',
        type: 'movie',
        year: '2024',
        country: 'USA',
        matchScore: 99,
        match: '99% Match',
        duration: '2h 08m',
        age: '18+',
        genres: 'Action, Comedy, Sci-Fi',
        trailerKey: '73_1biulkYk',
        poster: 'https://images.metahub.space/poster/medium/tt6263850/img',
        background: 'https://images.metahub.space/background/medium/tt6263850/img',
        overview: 'Wolverine is recovering from his injuries when he crosses paths with the loudmouth Deadpool. They team up to defeat a common enemy.'
    },
    {
        id: 'tt15239678',
        title: 'Dune: Part Two',
        type: 'movie',
        year: '2024',
        country: 'USA',
        matchScore: 99,
        match: '99% Match',
        duration: '2h 46m',
        age: '16+',
        genres: 'Action, Adventure, Sci-Fi',
        trailerKey: 'Way9Dexny3w',
        poster: 'https://images.metahub.space/poster/medium/tt15239678/img',
        background: 'https://images.metahub.space/background/medium/tt15239678/img',
        overview: 'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.'
    },
    {
        id: 'tt15398776',
        title: 'Oppenheimer',
        type: 'movie',
        year: '2023',
        country: 'USA',
        matchScore: 98,
        match: '98% Match',
        duration: '3h 00m',
        age: '18+',
        genres: 'Biography, Drama, History',
        trailerKey: 'uYPbbksJxIg',
        poster: 'https://images.metahub.space/poster/medium/tt15398776/img',
        background: 'https://images.metahub.space/background/medium/tt15398776/img',
        overview: 'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.'
    },
    {
        id: 'tt1375666',
        title: 'Inception',
        type: 'movie',
        year: '2010',
        country: 'USA',
        matchScore: 99,
        match: '99% Match',
        duration: '2h 28m',
        age: '16+',
        genres: 'Action, Sci-Fi, Thriller',
        trailerKey: 'YoHD9XEInc0',
        poster: 'https://images.metahub.space/poster/medium/tt1375666/img',
        background: 'https://images.metahub.space/background/medium/tt1375666/img',
        overview: 'A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.'
    },
    {
        id: 'tt0816692',
        title: 'Interstellar',
        type: 'movie',
        year: '2014',
        country: 'USA',
        matchScore: 97,
        match: '97% Match',
        duration: '2h 49m',
        age: '13+',
        genres: 'Adventure, Drama, Sci-Fi',
        trailerKey: 'zSWdZVtXT7E',
        poster: 'https://images.metahub.space/poster/medium/tt0816692/img',
        background: 'https://images.metahub.space/background/medium/tt0816692/img',
        overview: 'A team of explorers travels through a wormhole in space in an attempt to ensure humanity\'s survival.'
    },
    {
        id: 'tt0468569',
        title: 'The Dark Knight',
        type: 'movie',
        year: '2008',
        country: 'USA',
        matchScore: 99,
        match: '99% Match',
        duration: '2h 32m',
        age: '16+',
        genres: 'Action, Crime, Drama',
        trailerKey: 'EXeTwQWrcwY',
        poster: 'https://images.metahub.space/poster/medium/tt0468569/img',
        background: 'https://images.metahub.space/background/medium/tt0468569/img',
        overview: 'When the menace known as the Joker wreaks havoc and chaos on Gotham, Batman must accept one of the greatest tests of his ability.'
    },
    {
        id: 'tt14577672',
        title: 'Godzilla x Kong: The New Empire',
        type: 'movie',
        year: '2024',
        country: 'USA',
        matchScore: 94,
        match: '94% Match',
        duration: '1h 55m',
        age: '13+',
        genres: 'Action, Sci-Fi',
        trailerKey: 'lV1OOlGwExM',
        poster: 'https://images.metahub.space/poster/medium/tt14577672/img',
        background: 'https://images.metahub.space/background/medium/tt14577672/img',
        overview: 'Two ancient titans, Godzilla and Kong, clash in an epic battle as humans unravel their origins and connection to Skull Island.'
    },
    {
        id: 'tt22022452',
        title: 'Inside Out 2',
        type: 'movie',
        year: '2024',
        country: 'USA',
        matchScore: 96,
        match: '96% Match',
        duration: '1h 36m',
        age: 'PG',
        genres: 'Animation, Adventure, Comedy',
        trailerKey: 'LEjhY15eCx0',
        poster: 'https://images.metahub.space/poster/medium/tt22022452/img',
        background: 'https://images.metahub.space/background/medium/tt22022452/img',
        overview: 'Teenager Riley\'s mind undergoes sudden demolition to make room for brand-new Emotions: Anxiety, Envy, Ennui, and Embarrassment.'
    },
    {
        id: 'tt0133093',
        title: 'The Matrix',
        type: 'movie',
        year: '1999',
        country: 'USA',
        matchScore: 96,
        match: '96% Match',
        duration: '2h 16m',
        age: '16+',
        genres: 'Action, Sci-Fi',
        trailerKey: 'vKQi3bBA1y8',
        poster: 'https://images.metahub.space/poster/medium/tt0133093/img',
        background: 'https://images.metahub.space/background/medium/tt0133093/img',
        overview: 'A computer hacker learns from mysterious rebels about the true nature of his reality and his role in the war against its controllers.'
    },
    {
        id: 'tt0111161',
        title: 'The Shawshank Redemption',
        type: 'movie',
        year: '1994',
        country: 'USA',
        matchScore: 99,
        match: '99% Match',
        duration: '2h 22m',
        age: '16+',
        genres: 'Drama, Crime',
        trailerKey: 'PLl99DlL6b4',
        poster: 'https://images.metahub.space/poster/medium/tt0111161/img',
        background: 'https://images.metahub.space/background/medium/tt0111161/img',
        overview: 'Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.'
    }
];

// 2. TRENDING MOVIES
const TRENDING_MOVIES = [
    {
        id: 'tt18411490',
        title: 'Alien: Romulus',
        type: 'movie',
        year: '2024',
        country: 'USA',
        matchScore: 95,
        match: '95% Match',
        duration: '1h 59m',
        age: '18+',
        genres: 'Horror, Sci-Fi, Thriller',
        trailerKey: 'x0XDEhP4MQs',
        poster: 'https://images.metahub.space/poster/medium/tt18411490/img',
        background: 'https://images.metahub.space/background/medium/tt18411490/img',
        overview: 'While scavenging the deep ends of a derelict space station, a group of young colonizers come face-to-face with the most terrifying life form.'
    },
    {
        id: 'tt1160419',
        title: 'Dune: Part One',
        type: 'movie',
        year: '2021',
        country: 'USA',
        matchScore: 96,
        match: '96% Match',
        duration: '2h 35m',
        age: '13+',
        genres: 'Sci-Fi, Adventure',
        trailerKey: 'n9xhJrPXop4',
        poster: 'https://images.metahub.space/poster/medium/tt1160419/img',
        background: 'https://images.metahub.space/background/medium/tt1160419/img',
        overview: 'Paul Atreides travels to the most dangerous planet in the universe to ensure the future of his family and people.'
    },
    {
        id: 'tt1630029',
        title: 'Avatar: The Way of Water',
        type: 'movie',
        year: '2022',
        country: 'USA',
        matchScore: 95,
        match: '95% Match',
        duration: '3h 12m',
        age: '13+',
        genres: 'Action, Sci-Fi, Adventure',
        trailerKey: 'd9MyW72ELq0',
        poster: 'https://images.metahub.space/poster/medium/tt1630029/img',
        background: 'https://images.metahub.space/background/medium/tt1630029/img',
        overview: 'Jake Sully lives with his newfound family on Pandora. Once a familiar threat returns, Jake must work with Neytiri.'
    },
    {
        id: 'tt1877830',
        title: 'The Batman',
        type: 'movie',
        year: '2022',
        country: 'USA',
        matchScore: 94,
        match: '94% Match',
        duration: '2h 56m',
        age: '16+',
        genres: 'Action, Crime, Drama',
        trailerKey: 'mqqft2x_Aa4',
        poster: 'https://images.metahub.space/poster/medium/tt1877830/img',
        background: 'https://images.metahub.space/background/medium/tt1877830/img',
        overview: 'When a sadistic serial killer begins murdering key political figures in Gotham, Batman is forced to investigate.'
    },
    {
        id: 'tt10872600',
        title: 'Spider-Man: No Way Home',
        type: 'movie',
        year: '2021',
        country: 'USA',
        matchScore: 98,
        match: '98% Match',
        duration: '2h 28m',
        age: '13+',
        genres: 'Action, Adventure, Sci-Fi',
        trailerKey: 'JfVOs4VSpmA',
        poster: 'https://images.metahub.space/poster/medium/tt10872600/img',
        background: 'https://images.metahub.space/background/medium/tt10872600/img',
        overview: 'With Spider-Man\'s identity now revealed, Peter asks Doctor Strange for help. Dangerous foes from other worlds appear.'
    },
    {
        id: 'tt1745960',
        title: 'Top Gun: Maverick',
        type: 'movie',
        year: '2022',
        country: 'USA',
        matchScore: 97,
        match: '97% Match',
        duration: '2h 10m',
        age: '13+',
        genres: 'Action, Drama',
        trailerKey: 'giXco2jaZ_4',
        poster: 'https://images.metahub.space/poster/medium/tt1745960/img',
        background: 'https://images.metahub.space/background/medium/tt1745960/img',
        overview: 'After thirty years, Maverick is still pushing the envelope as a top naval aviator, but must confront ghosts of his past.'
    },
    {
        id: 'tt9362722',
        title: 'Spider-Man: Across the Spider-Verse',
        type: 'movie',
        year: '2023',
        country: 'USA',
        matchScore: 99,
        match: '99% Match',
        duration: '2h 20m',
        age: 'PG',
        genres: 'Animation, Action, Adventure',
        trailerKey: 'cqGjhVJWtEg',
        poster: 'https://images.metahub.space/poster/medium/tt9362722/img',
        background: 'https://images.metahub.space/background/medium/tt9362722/img',
        overview: 'Miles Morales catapults across the Multiverse, where he encounters a team of Spider-People charged with protecting its existence.'
    },
    {
        id: 'tt12584954',
        title: 'Twisters',
        type: 'movie',
        year: '2024',
        country: 'USA',
        matchScore: 93,
        match: '93% Match',
        duration: '2h 02m',
        age: '13+',
        genres: 'Action, Adventure, Thriller',
        trailerKey: 'Jb8p2D1h914',
        poster: 'https://images.metahub.space/poster/medium/tt12584954/img',
        background: 'https://images.metahub.space/background/medium/tt12584954/img',
        overview: 'An update to the 1996 film centered on a pair of storm chasers who risk their lives to test an experimental weather alert system.'
    }
];

// 3. BINGE-WORTHY TV SHOWS (KOREA, USA, UK)
const POPULAR_TV_SERIES = [
    {
        id: 'tt10919420',
        title: 'Squid Game',
        type: 'series',
        year: '2025',
        country: 'Korea',
        matchScore: 99,
        match: '99% Match',
        duration: '3 seasons',
        age: 'TV-MA',
        genres: 'Thriller, Drama, Mystery',
        trailerKey: 'oqxAJKy0ii4',
        poster: 'https://images.metahub.space/poster/medium/tt10919420/img',
        background: 'https://images.metahub.space/background/medium/tt10919420/img',
        overview: 'Hundreds of cash-strapped players accept a strange invitation to compete in children\'s games for a tempting prize with deadly stakes.'
    },
    {
        id: 'tt4574334',
        title: 'Stranger Things',
        type: 'series',
        year: '2016–',
        country: 'USA',
        matchScore: 99,
        match: '99% Match',
        duration: '4 Seasons',
        age: '16+',
        genres: 'Drama, Fantasy, Horror, Sci-Fi',
        trailerKey: 'b9EkMc79ZSU',
        poster: 'https://images.metahub.space/poster/medium/tt4574334/img',
        background: 'https://images.metahub.space/background/medium/tt4574334/img',
        overview: 'When a young boy vanishes, a small town uncovers a mystery involving secret experiments, terrifying supernatural forces and one strange girl.'
    },
    {
        id: 'tt0903747',
        title: 'Breaking Bad',
        type: 'series',
        year: '2008–2013',
        country: 'USA',
        matchScore: 99,
        match: '99% Match',
        duration: '5 Seasons',
        age: '18+',
        genres: 'Crime, Drama, Thriller',
        trailerKey: 'HhesaQXLuRY',
        poster: 'https://images.metahub.space/poster/medium/tt0903747/img',
        background: 'https://images.metahub.space/background/medium/tt0903747/img',
        overview: 'A chemistry teacher diagnosed with lung cancer turns to manufacturing and selling methamphetamine with a former student.'
    },
    {
        id: 'tt0944947',
        title: 'Game of Thrones',
        type: 'series',
        year: '2011–2019',
        country: 'USA',
        matchScore: 98,
        match: '98% Match',
        duration: '8 Seasons',
        age: '18+',
        genres: 'Action, Adventure, Drama',
        trailerKey: 'KPLWWIOCOOQ',
        poster: 'https://images.metahub.space/poster/medium/tt0944947/img',
        background: 'https://images.metahub.space/background/medium/tt0944947/img',
        overview: 'Nine noble families fight for control over the mythical lands of Westeros, while an ancient enemy returns after millennia.'
    },
    {
        id: 'tt1190634',
        title: 'The Boys',
        type: 'series',
        year: '2019–',
        country: 'USA',
        matchScore: 97,
        match: '97% Match',
        duration: '4 Seasons',
        age: '18+',
        genres: 'Action, Comedy, Sci-Fi',
        trailerKey: '06rueu_fh30',
        poster: 'https://images.metahub.space/poster/medium/tt1190634/img',
        background: 'https://images.metahub.space/background/medium/tt1190634/img',
        overview: 'A fun and irreverent take on what happens when superheroes abuse their superpowers rather than use them for good.'
    },
    {
        id: 'tt3581920',
        title: 'The Last of Us',
        type: 'series',
        year: '2023–',
        country: 'USA',
        matchScore: 98,
        match: '98% Match',
        duration: '1 Season',
        age: '18+',
        genres: 'Action, Adventure, Drama, Horror',
        trailerKey: 'uLtkt8BonwM',
        poster: 'https://images.metahub.space/poster/medium/tt3581920/img',
        background: 'https://images.metahub.space/background/medium/tt3581920/img',
        overview: 'After a global pandemic destroys civilization, a hardened survivor takes charge of a 14-year-old girl who may be humanity\'s last hope.'
    },
    {
        id: 'tt2442560',
        title: 'Peaky Blinders',
        type: 'series',
        year: '2013–2022',
        country: 'UK',
        matchScore: 98,
        match: '98% Match',
        duration: '6 Seasons',
        age: '18+',
        genres: 'Crime, Drama',
        trailerKey: 'oVzVdvGIC7U',
        poster: 'https://images.metahub.space/poster/medium/tt2442560/img',
        background: 'https://images.metahub.space/background/medium/tt2442560/img',
        overview: 'A gangster family epic set in 1900s England, centering on a gang who sew razor blades in the peaks of their caps, and their fierce boss Tommy Shelby.'
    }
];

// 4. BLOCKBUSTER ACTION & ADVENTURE
const ACTION_MOVIES = [
    {
        id: 'tt4154796',
        title: 'Avengers: Endgame',
        type: 'movie',
        year: '2019',
        country: 'USA',
        matchScore: 99,
        match: '99% Match',
        duration: '3h 01m',
        age: '13+',
        genres: 'Action, Adventure, Sci-Fi',
        trailerKey: 'TcMBFSGVi1c',
        poster: 'https://images.metahub.space/poster/medium/tt4154796/img',
        background: 'https://images.metahub.space/background/medium/tt4154796/img',
        overview: 'After devastating events, the universe is in ruins. With the help of allies, the Avengers assemble once more to reverse Thanos\' actions.'
    },
    {
        id: 'tt4154756',
        title: 'Avengers: Infinity War',
        type: 'movie',
        year: '2018',
        country: 'USA',
        matchScore: 99,
        match: '99% Match',
        duration: '2h 29m',
        age: '13+',
        genres: 'Action, Adventure, Sci-Fi',
        trailerKey: '6ZfuNTqbHE8',
        poster: 'https://images.metahub.space/poster/medium/tt4154756/img',
        background: 'https://images.metahub.space/background/medium/tt4154756/img',
        overview: 'The Avengers and their allies must be willing to sacrifice all in an attempt to defeat the powerful Thanos before his blitz of ruin.'
    },
    {
        id: 'tt0120737',
        title: 'The Lord of the Rings: The Fellowship of the Ring',
        type: 'movie',
        year: '2001',
        country: 'UK',
        matchScore: 99,
        match: '99% Match',
        duration: '2h 58m',
        age: '13+',
        genres: 'Action, Adventure, Fantasy',
        trailerKey: 'V75dMMIW2B4',
        poster: 'https://images.metahub.space/poster/medium/tt0120737/img',
        background: 'https://images.metahub.space/background/medium/tt0120737/img',
        overview: 'A meek Hobbit from the Shire and eight companions set out on a journey to destroy the One Ring and save Middle-earth.'
    },
    {
        id: 'tt2934292',
        title: 'John Wick: Chapter 4',
        type: 'movie',
        year: '2023',
        country: 'USA',
        matchScore: 95,
        match: '95% Match',
        duration: '2h 49m',
        age: '18+',
        genres: 'Action, Crime, Thriller',
        trailerKey: 'qEVUtrk8_B4',
        poster: 'https://images.metahub.space/poster/medium/tt2934292/img',
        background: 'https://images.metahub.space/background/medium/tt2934292/img',
        overview: 'John Wick uncovers a path to defeating The High Table, facing off against a powerful new enemy.'
    },
    {
        id: 'tt1392190',
        title: 'Mad Max: Fury Road',
        type: 'movie',
        year: '2015',
        country: 'USA',
        matchScore: 97,
        match: '97% Match',
        duration: '2h 00m',
        age: '16+',
        genres: 'Action, Adventure, Sci-Fi',
        trailerKey: 'hEJnMQG9ev8',
        poster: 'https://images.metahub.space/poster/medium/tt1392190/img',
        background: 'https://images.metahub.space/background/medium/tt1392190/img',
        overview: 'In a post-apocalyptic wasteland, a woman rebels against a tyrannical ruler with the aid of a group of female prisoners.'
    },
    {
        id: 'tt0172495',
        title: 'Gladiator',
        type: 'movie',
        year: '2000',
        country: 'USA',
        matchScore: 95,
        match: '95% Match',
        duration: '2h 35m',
        age: '16+',
        genres: 'Action, Adventure, Drama',
        trailerKey: 'owK1qxDselE',
        poster: 'https://images.metahub.space/poster/medium/tt0172495/img',
        background: 'https://images.metahub.space/background/medium/tt0172495/img',
        overview: 'A former Roman General sets out to exact vengeance against the corrupt emperor who murdered his family and sent him into slavery.'
    }
];

// 5. MIND-BENDING SCI-FI
const SCIFI_MOVIES = [
    {
        id: 'tt6723592',
        title: 'Tenet',
        type: 'movie',
        year: '2020',
        country: 'USA',
        matchScore: 94,
        match: '94% Match',
        duration: '2h 30m',
        age: '13+',
        genres: 'Action, Sci-Fi, Thriller',
        trailerKey: 'LdOM0x0WVSc',
        poster: 'https://images.metahub.space/poster/medium/tt6723592/img',
        background: 'https://images.metahub.space/background/medium/tt6723592/img',
        overview: 'Armed with only one word, Tenet, and fighting for the survival of the entire world, a Protagonist journeys through a twilight world of international espionage.'
    },
    {
        id: 'tt2543164',
        title: 'Arrival',
        type: 'movie',
        year: '2016',
        country: 'USA',
        matchScore: 96,
        match: '96% Match',
        duration: '1h 56m',
        age: '13+',
        genres: 'Drama, Mystery, Sci-Fi',
        trailerKey: 'tFMo3UJ4B4g',
        poster: 'https://images.metahub.space/poster/medium/tt2543164/img',
        background: 'https://images.metahub.space/background/medium/tt2543164/img',
        overview: 'A linguist works with the military to communicate with alien lifeforms after twelve mysterious spacecraft appear.'
    },
    {
        id: 'tt1856101',
        title: 'Blade Runner 2049',
        type: 'movie',
        year: '2017',
        country: 'USA',
        matchScore: 95,
        match: '95% Match',
        duration: '2h 44m',
        age: '16+',
        genres: 'Action, Drama, Mystery, Sci-Fi',
        trailerKey: 'gCcx85zbxz4',
        poster: 'https://images.metahub.space/poster/medium/tt1856101/img',
        background: 'https://images.metahub.space/background/medium/tt1856101/img',
        overview: 'Young Blade Runner K discovers a secret that leads him to track down former Blade Runner Rick Deckard.'
    },
    {
        id: 'tt0482571',
        title: 'The Prestige',
        type: 'movie',
        year: '2006',
        country: 'UK',
        matchScore: 97,
        match: '97% Match',
        duration: '2h 10m',
        age: '13+',
        genres: 'Drama, Mystery, Sci-Fi',
        trailerKey: 'o4gHCmTQDVI',
        poster: 'https://images.metahub.space/poster/medium/tt0482571/img',
        background: 'https://images.metahub.space/background/medium/tt0482571/img',
        overview: 'Two stage magicians engage in a bitter rivalry to create the ultimate illusion while sacrificing everything.'
    }
];

// 6. HORROR & SUSPENSE
const HORROR_MOVIES = [
    {
        id: 'tt5052448',
        title: 'Get Out',
        type: 'movie',
        year: '2017',
        country: 'USA',
        matchScore: 96,
        match: '96% Match',
        duration: '1h 44m',
        age: '18+',
        genres: 'Horror, Mystery, Thriller',
        trailerKey: 'DzfpyUB60YY',
        poster: 'https://images.metahub.space/poster/medium/tt5052448/img',
        background: 'https://images.metahub.space/background/medium/tt5052448/img',
        overview: 'A young African-American visits his white girlfriend\'s parents for the weekend, discovering disturbing secrets.'
    },
    {
        id: 'tt7784604',
        title: 'Hereditary',
        type: 'movie',
        year: '2018',
        country: 'USA',
        matchScore: 93,
        match: '93% Match',
        duration: '2h 07m',
        age: '18+',
        genres: 'Drama, Horror, Mystery',
        trailerKey: 'V6wWKNij_1M',
        poster: 'https://images.metahub.space/poster/medium/tt7784604/img',
        background: 'https://images.metahub.space/background/medium/tt7784604/img',
        overview: 'A grieving family is haunted by tragic and disturbing occurrences after the death of their secretive grandmother.'
    },
    {
        id: 'tt6644200',
        title: 'A Quiet Place',
        type: 'movie',
        year: '2018',
        country: 'USA',
        matchScore: 95,
        match: '95% Match',
        duration: '1h 30m',
        age: '16+',
        genres: 'Drama, Horror, Sci-Fi',
        trailerKey: 'WR7cc5t7tv8',
        poster: 'https://images.metahub.space/poster/medium/tt6644200/img',
        background: 'https://images.metahub.space/background/medium/tt6644200/img',
        overview: 'A family must navigate their lives in silence to avoid mysterious creatures that hunt by sound.'
    }
];

// 7. CRITICALLY ACCLAIMED DRAMAS & ASIAN HITS
const DRAMA_MOVIES = [
    {
        id: 'tt6751668',
        title: 'Parasite',
        type: 'movie',
        year: '2019',
        country: 'Korea',
        matchScore: 99,
        match: '99% Match',
        duration: '2h 12m',
        age: '16+',
        genres: 'Drama, Thriller, Comedy',
        trailerKey: '5xH0RZE3y4E',
        poster: 'https://images.metahub.space/poster/medium/tt6751668/img',
        background: 'https://images.metahub.space/background/medium/tt6751668/img',
        overview: 'Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.'
    },
    {
        id: 'tt0245429',
        title: 'Spirited Away',
        type: 'movie',
        year: '2001',
        country: 'Japan',
        matchScore: 98,
        match: '98% Match',
        duration: '2h 05m',
        age: 'PG',
        genres: 'Animation, Adventure, Fantasy',
        trailerKey: 'ByXuk9QqQkk',
        poster: 'https://images.metahub.space/poster/medium/tt0245429/img',
        background: 'https://images.metahub.space/background/medium/tt0245429/img',
        overview: 'During her family\'s move to the suburbs, a sullen 10-year-old girl wanders into a world ruled by gods, witches, and spirits.'
    },
    {
        id: 'tt0110912',
        title: 'Pulp Fiction',
        type: 'movie',
        year: '1994',
        country: 'USA',
        matchScore: 98,
        match: '98% Match',
        duration: '2h 34m',
        age: '18+',
        genres: 'Crime, Drama',
        trailerKey: 's7EdQ4FqbhY',
        poster: 'https://images.metahub.space/poster/medium/tt0110912/img',
        background: 'https://images.metahub.space/background/medium/tt0110912/img',
        overview: 'The lives of two mob hitmen, a boxer, a gangster and his wife intertwine in tales of violence and redemption.'
    },
    {
        id: 'tt0068646',
        title: 'The Godfather',
        type: 'movie',
        year: '1972',
        country: 'USA',
        matchScore: 99,
        match: '99% Match',
        duration: '2h 55m',
        age: '18+',
        genres: 'Crime, Drama',
        trailerKey: 'sY1S34973zA',
        poster: 'https://images.metahub.space/poster/medium/tt0068646/img',
        background: 'https://images.metahub.space/background/medium/tt0068646/img',
        overview: 'The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant son.'
    },
    {
        id: 'tt0109830',
        title: 'Forrest Gump',
        type: 'movie',
        year: '1994',
        country: 'USA',
        matchScore: 98,
        match: '98% Match',
        duration: '2h 22m',
        age: '13+',
        genres: 'Drama, Romance, Comedy',
        trailerKey: 'bLvqoHBptjg',
        poster: 'https://images.metahub.space/poster/medium/tt0109830/img',
        background: 'https://images.metahub.space/background/medium/tt0109830/img',
        overview: 'The history of the United States unfolds through the perspective of an Alabama man with an IQ of 75.'
    }
];

// Helper Functions for Live Cinemeta API Data Formatting
function formatRuntime(runtime) {
    if (!runtime) return '2h 10m';
    if (typeof runtime === 'string' && (runtime.includes('h') || runtime.includes('m'))) return runtime;
    const mins = parseInt(runtime, 10);
    if (isNaN(mins)) return '2h 10m';
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function formatCinemetaItem(m, fallbackType = 'movie') {
    const type = m.type || fallbackType;
    const yearStr = String(m.releaseInfo || m.year || '2024').substring(0, 4);
    const score = Math.floor(92 + (parseInt((m.id || '').replace(/\D/g, '').slice(-2) || '50', 10) % 7));
    const genresStr = Array.isArray(m.genres) ? m.genres.join(', ') : (m.genres || 'Action, Drama');
    const runtimeStr = m.runtime ? (type === 'series' ? `${m.runtime}` : formatRuntime(m.runtime)) : (type === 'series' ? 'TV Series' : '2h 10m');
    const posterUrl = m.poster || `https://images.metahub.space/poster/medium/${m.id}/img`;
    const bgUrl = m.background || `https://images.metahub.space/background/medium/${m.id}/img`;

    const authenticTrailer = (m.trailerStreams && m.trailerStreams[0] && m.trailerStreams[0].ytId)
        || (m.trailers && m.trailers[0] && m.trailers[0].source)
        || m.trailer
        || null;

    return {
        id: m.id,
        title: m.name,
        type: type,
        year: yearStr,
        country: m.country || (genresStr.includes('Animation') ? 'Japan' : (genresStr.includes('Drama') && (m.name || '').match(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/) ? 'Korea' : 'USA')),
        matchScore: score,
        match: `${score}% Match`,
        duration: runtimeStr,
        age: type === 'series' ? '18+' : '16+',
        genres: genresStr,
        trailerKey: authenticTrailer,
        poster: posterUrl,
        background: bgUrl,
        overview: m.description || 'Watch now with ultra-fast multi-server streaming.'
    };
}

// Global dictionary of verified authentic movie & series trailers
const KNOWN_TRAILERS = {
    // Top Series
    'tt10919420': 'oqxAJKy0ii4', // Squid Game
    'tt4574334': 'b9EkMc79ZSU',  // Stranger Things
    'tt0903747': 'HhesaQXLuRY',  // Breaking Bad
    'tt0944947': 'KPLWWIOCOOQ',  // Game of Thrones
    'tt1190634': '06rueu_fh30',  // The Boys
    'tt13443470': 'vM-Bja2Gy04', // Wednesday
    'tt6468322': 'yQEondeGvLk',  // Money Heist
    'tt14144734': 'K-8VYK0u50c', // House of the Dragon
    'tt2861424': '5-g0bV-q76Y',  // Rick and Morty
    'tt2306299': '9GgxinPwAGc',  // Vikings
    'tt2442560': 'oVzVdvGIC7U',  // Peaky Blinders
    // K-Drama & Cinema
    'tt14169960': 'IN5TD4VRcZU', // All of Us Are Dead
    'tt16345474': 'tqVVWWbtvxI', // The Glory
    'tt10850932': 'eXMjTXL2Vks', // Crash Landing on You
    'tt13433802': '_J8tYxSB_LQ', // Vincenzo
    'tt11612120': '7rI56NmD33Y', // Sweet Home
    'tt7053188': '4l-yLOAkI10',  // Kingdom
    'tt5994364': '8AcNGoubc5c',  // Goblin
    'tt4927092': '3Uj4X8hE_bA',  // Descendants of the Sun
    'tt29583707': '8E54Vj9XvT4', // My Demon
    'tt21609352': '38rQ2Xn013c', // Moving
    'tt11239560': 'NNp0XnS9z_Y', // Itaewon Class
    'tt27587845': 'v24pYqXzEkg', // Queen of Tears
    'tt6751668': '5xH0RZE3y4E',  // Parasite
    'tt5700672': 'pyWuHv2-Abk',  // Train to Busan
    'tt27829144': 'sIom_aF_mI8', // Exhuma
    // Malaysia Cinema
    'tt11347146': 'h1vfzjY5LXs', // Mat Kilau
    'tt31908752': 'Y7vDskk7PqE', // Sheriff
    'tt30253785': 'NlE5d334KqY', // Pendekar Awang
    'tt5132854': 'Gg4P2K_Ff4w',  // Polis Evo
    'tt9063106': 'qH62UvU8r5g',  // Paskal
    'tt22024396': '8Y7fW2aC4j4', // Malbatt
    'tt14571464': 'lU85xL3X94c', // Air Force The Movie
    'tt11194492': '5k_92k4YvW0', // Wira
    'tt27162200': '6jZf7zX1P1M', // The Experts
    'tt1877531': 'G9K7z4W0R3g',  // KL Gangster
    'tt5584514': 't8lF_gB4aG4',  // Munafik
    'tt8266228': 'M2K7pL8z9Vw',  // Munafik 2
    'tt27445004': 'v7sXk9R4GzE', // Abang Adik
    'tt11388746': '5B56zYfK-W4', // Ejen Ali: The Movie
    'tt10419266': 'h8Fw5N7hZ8s', // BoBoiBoy Movie 2
    'tt24225212': '7fFk8U_8Jj8', // Mechamato Movie
    // Hollywood Hits
    'tt1375666': 'YoHD9XEInc0',  // Inception
    'tt0816692': 'zSWdZVtXT7E',  // Interstellar
    'tt0468569': 'EXeTwQWrcwY',  // The Dark Knight
    'tt15398776': 'uYPbbksJxIg', // Oppenheimer
    'tt1517268': 'pBk4NYhWNMM',  // Barbie
    'tt0499549': 'd9MyW72ELq0',  // Avatar
    'tt1630029': 'giXco2jaZ_4',  // Avatar: The Way of Water
    'tt9218128': '4rgYUipGJNo',  // Gladiator II
    'tt15239678': 'Way9Dexny3w', // Dune: Part Two
    'tt1160419': 'n9xhJrPXop4'   // Dune (2021)
};

class NetflixApp {
    constructor() {
        this.selectedMedia = null;
        this.currentHero = null;
        this.watchlistKey = 'devflix_user_watchlist';
        this.cacheKey = 'devflix_api_catalog_cache_v5';
        this.liteModeKey = 'devflix_lite_manual_v2';
        this.currentGenre = 'all';
        this.currentCountry = 'all';
        this.currentSort = 'featured';
        this.currentYear = 'all';
        this.displayedCount = 24;

        this.videoTimer = null;
        this.isMuted = true;

        // Auto-detect Smart TV / 1GB low-RAM devices before first DOM render
        this.isTVDevice = this.detectTVEnvironment();
        this.isLiteMode = this.detectInitialLiteMode();
        document.body.classList.toggle('lite-mode', this.isLiteMode);
        this.setupRuntimeTVRemoteDetector();

        // Categorized arrays loaded directly from API
        this.latestMovies = [];
        this.top10Movies = [];
        this.trendingMovies = [];
        this.popularSeries = [];
        this.actionMovies = [];
        this.scifiMovies = [];
        this.horrorMovies = [];
        this.dramaMovies = [];
        this.allTitles = [];

        // Check if cached API data exists in localStorage for instant boot
        const cached = this.loadApiCache();
        const cacheAgeMs = cached && cached.timestamp ? (Date.now() - cached.timestamp) : Infinity;
        this.hasFreshCache = Boolean(cached && cached.top10 && cached.top10.length > 0 && cacheAgeMs < 30 * 60 * 1000);

        if (cached && cached.top10 && cached.top10.length > 0) {
            this.applyApiCatalogs(cached);
        } else {
            this.applyFallbackCatalogs();
        }

        this.init();
    }

    detectTVEnvironment() {
        try {
            const params = new URLSearchParams(window.location.search || '');
            if (params.get('tv') === '1' || params.get('lite') === '1') return true;
        } catch (e) {}

        const ua = (navigator.userAgent || '').toLowerCase();
        const platform = (navigator.platform || '').toLowerCase();
        const combined = `${ua} ${platform}`;

        // 1. Explicit Smart TV / TV Box / TV Browser User-Agents
        const tvRegex = /smart-tv|smarttv|googletv|android tv|tizen|web0s|webos|netcast|viera|aquos|bravia|aft|crkey|mibox|hbbtv|hisense|vidaa|philips|panasonic|sharp|toshiba|tcl|changhong|skyworth|coocaa|tvbro|puffin|browsehere|zeus|jio|odin|vewd|opera tv|foxxum|leanback|large screen|ce-html|dlna|roku|firetv|shield|chromecast|tv box|tvbox|tx3|mxq|x96|h96|tanix|beelink|mecool|ugoos|zidoo|unifi|astro/;
        if (tvRegex.test(combined)) return true;

        // 2. Android / ARM Linux without touchscreen (or Desktop-spoofing Android TV Box)
        const isArmOrAndroid = /android|armv7|armv8|aarch64|linux arm/.test(combined);
        const maxTouch = typeof navigator.maxTouchPoints === 'number' ? navigator.maxTouchPoints : 0;
        const sw = window.screen ? window.screen.width : window.innerWidth;
        const sh = window.screen ? window.screen.height : window.innerHeight;
        const isLandscapeLarge = Math.max(sw, sh) >= 960 && sw >= sh;

        if (isArmOrAndroid && maxTouch === 0) return true;
        if (isArmOrAndroid && !/mobile/.test(ua) && isLandscapeLarge) return true;

        // 3. Check GPU Renderer for common 1GB/2GB Smart TV & Android Box GPUs (Mali-400/450/G31/T720)
        try {
            const canvas = document.createElement('canvas');
            const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
            if (gl) {
                const dbg = gl.getExtension('WEBGL_debug_renderer_info');
                const renderer = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '').toLowerCase() : '';
                const loseExt = gl.getExtension('WEBGL_lose_context');
                if (loseExt) loseExt.loseContext();
                if (/mali-400|mali-450|mali-g31|mali-t720|mali-t820|videocore/.test(renderer)) {
                    return true;
                }
            }
        } catch (e) {}

        return false;
    }

    detectInitialLiteMode() {
        try {
            const manualPref = localStorage.getItem(this.liteModeKey);
            if (manualPref === '1') return true;
            if (manualPref === '0') return false;
        } catch (e) {}

        if (this.isTVDevice) return true;

        const lowRam = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2;
        const ua = (navigator.userAgent || '').toLowerCase();
        const lowCpuArm = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4 && /android|linux/.test(ua);
        return Boolean(lowRam || lowCpuArm);
    }

    setupRuntimeTVRemoteDetector() {
        // If browser spoofed Desktop PC UA completely, detect first actual TV remote hardware key press
        const onKey = (e) => {
            const tvRemoteKeyCodes = [19, 20, 21, 22, 23, 4, 10009, 461, 179, 227, 228, 403, 404, 405, 406];
            if (tvRemoteKeyCodes.includes(e.keyCode)) {
                this.isTVDevice = true;
                let hasManualOff = false;
                try { hasManualOff = localStorage.getItem(this.liteModeKey) === '0'; } catch (err) {}
                if (!this.isLiteMode && !hasManualOff) {
                    this.isLiteMode = true;
                    this.stopBackgroundVideo();
                    this.syncLiteModeUI();
                    this.renderAllRails();
                    this.showToast('📺 Smart TV Dikesan: ⚡ Lite Mode Auto-ON');
                }
                window.removeEventListener('keydown', onKey);
            }
        };
        window.addEventListener('keydown', onKey);
    }

    getScrollBehavior() {
        return this.isLiteMode ? 'auto' : 'smooth';
    }

    showToast(message) {
        let toast = document.getElementById('devflix-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'devflix-toast';
            toast.className = 'devflix-toast';
            document.body.appendChild(toast);
        }
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(this.toastTimer);
        this.toastTimer = setTimeout(() => {
            toast.classList.remove('show');
        }, 2400);
    }

    syncLiteModeUI() {
        document.body.classList.toggle('lite-mode', this.isLiteMode);
        const navBtn = document.getElementById('lite-mode-toggle-btn');
        const navBtnText = document.getElementById('lite-mode-btn-text');
        const menuLabel = document.getElementById('menu-litemode-label');

        if (navBtn) navBtn.classList.toggle('active', this.isLiteMode);
        if (navBtnText) navBtnText.textContent = this.isLiteMode ? 'Lite: ON' : 'Lite: OFF';
        if (menuLabel) menuLabel.textContent = this.isLiteMode ? '⚡ TV Lite Mode: ON (Jimat RAM)' : '⚡ TV Lite Mode: OFF';
    }

    toggleLiteMode() {
        this.isLiteMode = !this.isLiteMode;
        try {
            localStorage.setItem(this.liteModeKey, this.isLiteMode ? '1' : '0');
        } catch (e) {}

        if (this.isLiteMode) {
            this.stopBackgroundVideo();
        }
        this.syncLiteModeUI();
        this.renderAllRails();
        this.showToast(this.isLiteMode
            ? '⚡ TV Lite Mode Aktif (Jimat RAM & Lancar untuk TV)'
            : '✨ Standard Visual Mode Aktif');
    }

    openRandomSurprise() {
        if (!this.allTitles || this.allTitles.length === 0) return;
        const pick = this.allTitles[Math.floor(Math.random() * this.allTitles.length)];
        if (pick) {
            this.openInfoModal(pick);
            this.showToast(`🎲 Pilihan Rawak: ${pick.title}`);
        }
    }

    loadApiCache() {
        try {
            const raw = localStorage.getItem(this.cacheKey);
            return raw ? JSON.parse(raw) : null;
        } catch (e) { return null; }
    }

    saveApiCache(data) {
        try {
            localStorage.setItem(this.cacheKey, JSON.stringify(data));
        } catch (e) {}
    }

    applyApiCatalogs(data) {
        this.latestMovies = shuffleArray(data.latest || [...LATEST_2026_MOVIES]);
        this.top10Movies = shuffleArray(data.top10 || [...NETFLIX_TOP_10]).slice(0, 10);
        this.trendingMovies = shuffleArray(data.trending || [...TRENDING_MOVIES]).slice(0, 18);
        this.popularSeries = shuffleArray(data.series || [...POPULAR_TV_SERIES]);
        this.actionMovies = shuffleArray(data.action || [...ACTION_MOVIES]);
        this.scifiMovies = shuffleArray(data.scifi || [...SCIFI_MOVIES]);
        this.horrorMovies = shuffleArray(data.horror || [...HORROR_MOVIES]);
        this.dramaMovies = shuffleArray(data.drama || [...DRAMA_MOVIES]);

        this.malaysiaMovies = [...MALAYSIA_CINEMA_COLLECTION];

        this.allTitles = this.deduplicateTitles([
            ...this.latestMovies,
            ...this.malaysiaMovies,
            ...this.top10Movies,
            ...this.trendingMovies,
            ...this.popularSeries,
            ...this.actionMovies,
            ...this.scifiMovies,
            ...this.horrorMovies,
            ...this.dramaMovies
        ]);

        if (this.allTitles.length > 0) {
            this.currentHero = this.popularSeries.find(s => s.id === 'tt10919420') || this.latestMovies[0] || this.top10Movies[0] || this.allTitles[0];
        }
    }

    applyFallbackCatalogs() {
        this.latestMovies = shuffleArray([...LATEST_2026_MOVIES]);
        this.malaysiaMovies = [...MALAYSIA_CINEMA_COLLECTION];
        this.top10Movies = shuffleArray([...NETFLIX_TOP_10]).slice(0, 10);
        this.trendingMovies = shuffleArray([...TRENDING_MOVIES]).slice(0, 18);
        this.popularSeries = [...POPULAR_TV_SERIES];
        this.actionMovies = [...ACTION_MOVIES];
        this.scifiMovies = [...SCIFI_MOVIES];
        this.horrorMovies = [...HORROR_MOVIES];
        this.dramaMovies = [...DRAMA_MOVIES];

        this.allTitles = this.deduplicateTitles([
            ...this.latestMovies,
            ...this.malaysiaMovies,
            ...this.top10Movies,
            ...this.trendingMovies,
            ...this.popularSeries,
            ...this.actionMovies,
            ...this.scifiMovies,
            ...this.horrorMovies,
            ...this.dramaMovies
        ]);

        this.currentHero = this.popularSeries.find(s => s.id === 'tt10919420') || this.top10Movies[0] || this.allTitles[0];
    }

    deduplicateTitles(list) {
        const seen = new Set();
        return list.filter(item => {
            if (!item || !item.id || seen.has(item.id)) return false;
            seen.add(item.id);
            return true;
        });
    }

    init() {
        this.syncLiteModeUI();
        this.renderAllRails();
        this.setupHeroBillboard();
        this.setupGenreFilter();
        this.setupSortControls();
        this.setupAtoZControls();
        this.setupTVRemoteNavigation();
        this.setupSidebarNavigation();
        this.setupTopNavbar();
        this.setupMobileNavigation();
        this.setupSearch();
        this.setupInfoModal();
        this.setupTrailerModal();
        this.renderContinueWatching();
        this.setupRailArrows();
        this.setupLoadMore();
        this.setupSoundToggle();

        // Dedicated Shuffle & Randomize Button
        const shuffleBtn = document.getElementById('shuffle-rails-btn');
        if (shuffleBtn) {
            shuffleBtn.onclick = (e) => {
                e.preventDefault();
                shuffleBtn.classList.add('active');
                this.randomizeAndRenderAll();
                setTimeout(() => shuffleBtn.classList.remove('active'), 300);
            };
        }

        // Listen for history updates
        window.addEventListener('netflix_history_changed', () => {
            this.renderContinueWatching();
            this.renderNextWatchRail();
        });

        // Only pull live API on startup if cache is missing or expired (>30 mins) to prevent double DOM rebuild on TV
        if (!this.hasFreshCache) {
            this.fetchLiveCinemetaCatalogs();
        }
    }

    randomizeAndRenderAll() {
        this.latestMovies = shuffleArray(this.latestMovies);
        this.top10Movies = shuffleArray(this.allTitles.filter(m => m.type === 'movie')).slice(0, 10);
        this.trendingMovies = shuffleArray(this.allTitles).filter(m => !this.top10Movies.some(t => t.id === m.id)).slice(0, 18);
        this.currentHero = this.latestMovies[0] || this.top10Movies[0];
        this.renderAllRails();
        this.buildHeroSlides();
        if (this.currentHero) this.updateHeroDisplay(this.currentHero, false);
    }

    renderAllSkeletons() {
        const rails = ['latest-rail', 'top10-rail', 'malaysia-rail', 'trending-rail', 'tvseries-rail', 'action-rail', 'scifi-rail', 'horror-rail', 'drama-rail'];
        rails.forEach(id => {
            const container = document.getElementById(id);
            if (container) {
                container.innerHTML = '';
                for (let i = 0; i < 7; i++) {
                    const sk = document.createElement('div');
                    sk.className = id === 'latest-rail' 
                        ? 'vision-card-portrait latest-expand-card skeleton-card-pulse' 
                        : 'vision-mini-card skeleton-card-pulse';
                    container.appendChild(sk);
                }
            }
        });
    }

    async fetchLiveCinemetaCatalogs() {
        const fetchCatalog = async (url) => {
            try {
                const res = await fetch(url);
                if (res.ok) {
                    const data = await res.json();
                    return (data && Array.isArray(data.metas)) ? data.metas : [];
                }
            } catch (e) {
                console.warn('Cinemeta catalog fetch error:', url, e);
            }
            return [];
        };

        try {
            // Show skeleton loading if first visit without cache
            const hasExisting = this.top10Movies && this.top10Movies.length > 0;
            if (!hasExisting) {
                this.renderAllSkeletons();
            }

            // Dynamic random skip offsets for Cinemeta catalog
            const skip1 = Math.floor(Math.random() * 6) * 20; // 0, 20, 40, 60, 80, 100
            const skip2 = Math.floor(Math.random() * 6) * 20 + 10;
            const genresPool = ['Action', 'Sci-Fi', 'Horror', 'Drama', 'Adventure', 'Comedy', 'Thriller', 'Animation'];
            const randomGenre1 = genresPool[Math.floor(Math.random() * genresPool.length)];
            const randomGenre2 = genresPool[(Math.floor(Math.random() * genresPool.length) + 1) % genresPool.length];

            const [
                topMovies1Raw,
                topMovies2Raw,
                genre1Raw,
                genre2Raw,
                topSeriesRaw
            ] = await Promise.all([
                fetchCatalog(`https://v3-cinemeta.strem.io/catalog/movie/top/skip=${skip1}.json`),
                fetchCatalog(`https://v3-cinemeta.strem.io/catalog/movie/top/skip=${skip2}.json`),
                fetchCatalog(`https://v3-cinemeta.strem.io/catalog/movie/top/genre=${randomGenre1}.json`),
                fetchCatalog(`https://v3-cinemeta.strem.io/catalog/movie/top/genre=${randomGenre2}.json`),
                fetchCatalog(`https://v3-cinemeta.strem.io/catalog/series/top/skip=${Math.floor(Math.random() * 4) * 20}.json`)
            ]);

            const topMovies = this.deduplicateTitles([
                ...topMovies1Raw.map(m => formatCinemetaItem(m, 'movie')),
                ...topMovies2Raw.map(m => formatCinemetaItem(m, 'movie')),
                ...genre1Raw.map(m => formatCinemetaItem(m, 'movie')),
                ...genre2Raw.map(m => formatCinemetaItem(m, 'movie'))
            ]);
            const topSeries = topSeriesRaw.map(m => formatCinemetaItem(m, 'series'));

            if (topMovies.length > 0) {
                // Filter recent blockbusters (2024 - 2026)
                const allRecent = topMovies.filter(m => parseInt(m.year, 10) >= 2024);
                const latestPool = allRecent.length >= 6 ? allRecent : topMovies;

                // 1. RANDOMIZE Latest Blockbusters (2025 - 2026) - shuffled from huge pool + 2026 fallbacks
                const randomizedLatest = shuffleArray([...latestPool, ...LATEST_2026_MOVIES]).slice(0, 15);

                // 2. RANDOMIZE Top 10 in Movies Today - shuffled from top movies + NETFLIX_TOP_10
                const randomizedTop10 = shuffleArray([...topMovies, ...NETFLIX_TOP_10]).slice(0, 10);

                // 3. RANDOMIZE New & Popular (Trending) - shuffled from remaining pool
                const randomizedTrending = shuffleArray([...topMovies, ...TRENDING_MOVIES])
                    .filter(m => !randomizedTop10.some(t => t.id === m.id))
                    .slice(0, 18);

                const freshCatalogs = {
                    latest: randomizedLatest,
                    top10: randomizedTop10,
                    trending: randomizedTrending,
                    series: shuffleArray(topSeries).slice(0, 15),
                    action: shuffleArray(genre1Raw.map(m => formatCinemetaItem(m, 'movie'))).slice(0, 15),
                    scifi: shuffleArray(genre2Raw.map(m => formatCinemetaItem(m, 'movie'))).slice(0, 15),
                    horror: shuffleArray(this.horrorMovies).slice(0, 15),
                    drama: shuffleArray(this.dramaMovies).slice(0, 15),
                    timestamp: Date.now()
                };

                // Update application state with 100% dynamic live data
                this.applyApiCatalogs(freshCatalogs);

                // Re-render UI with live data
                this.renderAllRails();
                if (this.currentHero) this.updateHeroDisplay(this.currentHero, false);

                // Cache to localStorage for instant subsequent loads
                this.saveApiCache(freshCatalogs);
                this.hasFreshCache = true;
            }
        } catch (err) {
            console.error('Error fetching live Cinemeta catalogs:', err);
        }
    }

    setupHeroBillboard() {
        this.heroSlides = [];
        this.heroSlideIndex = 0;
        this.buildHeroSlides();
        this.updateHeroDisplay(this.currentHero, false);

        const banner = document.getElementById('hero-billboard');
        if (banner) {
            // Hover directly on hero billboard plays official trailer in background after 300ms (disabled in Lite Mode)
            banner.addEventListener('mouseenter', () => {
                if (!this.currentHero || this.isLiteMode) return;
                clearTimeout(this.heroVideoTimer);
                this.heroVideoTimer = setTimeout(() => {
                    this.playBackgroundVideo(this.currentHero);
                }, 300);
            });

            banner.addEventListener('mouseleave', () => {
                clearTimeout(this.heroVideoTimer);
                if (this.isLiteMode) return;
                // Pause trailer and fade back to poster after leaving
                this.heroVideoTimer = setTimeout(() => {
                    this.stopBackgroundVideo();
                }, 1500);
            });

            // Touch swipe left / right on mobile & tablet to browse featured movies
            let touchStartX = 0;
            let touchStartY = 0;
            let touchMoved = false;

            banner.addEventListener('touchstart', (e) => {
                if (!e.touches || e.touches.length !== 1) return;
                touchStartX = e.touches[0].clientX;
                touchStartY = e.touches[0].clientY;
                touchMoved = true;
            }, { passive: true });

            banner.addEventListener('touchend', (e) => {
                if (!touchMoved || !e.changedTouches || !e.changedTouches.length) return;
                touchMoved = false;
                const dx = e.changedTouches[0].clientX - touchStartX;
                const dy = e.changedTouches[0].clientY - touchStartY;
                // Horizontal swipe threshold (avoids triggering on vertical page scroll)
                if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) * 1.15) {
                    this.stepHeroSlide(dx < 0 ? 1 : -1);
                }
            }, { passive: true });

            // Mouse drag left / right on desktop
            let mouseDownX = null;
            let mouseDownY = null;
            banner.addEventListener('mousedown', (e) => {
                if (e.button !== 0 || e.target.closest('button, a, input, select')) return;
                mouseDownX = e.clientX;
                mouseDownY = e.clientY;
            });
            banner.addEventListener('mouseup', (e) => {
                if (mouseDownX === null) return;
                const dx = e.clientX - mouseDownX;
                const dy = e.clientY - mouseDownY;
                mouseDownX = null;
                mouseDownY = null;
                if (Math.abs(dx) >= 55 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                    this.stepHeroSlide(dx < 0 ? 1 : -1);
                }
            });
            banner.addEventListener('mouseleave', () => {
                mouseDownX = null;
                mouseDownY = null;
            });
        }

        const prevBtn = document.getElementById('hero-prev-btn');
        if (prevBtn) {
            prevBtn.onclick = (e) => {
                e.stopPropagation();
                this.stepHeroSlide(-1);
            };
        }

        const nextBtn = document.getElementById('hero-next-btn');
        if (nextBtn) {
            nextBtn.onclick = (e) => {
                e.stopPropagation();
                this.stepHeroSlide(1);
            };
        }

        const playBtn = document.getElementById('hero-play-button');
        if (playBtn) {
            playBtn.onclick = () => {
                if (window.netflixPlayer) window.netflixPlayer.play(this.currentHero);
            };
        }

        const trailerBtn = document.getElementById('hero-trailer-btn');
        if (trailerBtn) {
            trailerBtn.onclick = (e) => {
                e.stopPropagation();
                if (this.currentHero) this.openTrailerModal(this.currentHero);
            };
        }

        const infoBtn = document.getElementById('hero-info-button');
        if (infoBtn) {
            infoBtn.onclick = () => this.openInfoModal(this.currentHero);
        }

        const badgePill = document.getElementById('hero-right-badge');
        if (badgePill) {
            badgePill.onclick = (e) => {
                e.stopPropagation();
                this.playBackgroundVideo(this.currentHero);
            };
        }
    }

    buildHeroSlides() {
        const pool = [
            this.currentHero,
            ...(this.latestMovies || []),
            ...(this.top10Movies || []),
            ...(this.popularSeries || []),
            ...(this.trendingMovies || [])
        ].filter(Boolean);

        const seen = new Set();
        const slides = [];
        for (const item of pool) {
            if (!item || !item.id || seen.has(item.id)) continue;
            seen.add(item.id);
            slides.push(item);
            if (slides.length >= 8) break;
        }
        this.heroSlides = slides;
        const curIdx = this.currentHero ? slides.findIndex(s => s.id === this.currentHero.id) : 0;
        this.heroSlideIndex = curIdx >= 0 ? curIdx : 0;
        this.renderHeroDots();
    }

    renderHeroDots() {
        const dotsWrap = document.getElementById('hero-card-dots');
        if (!dotsWrap || !this.heroSlides || this.heroSlides.length === 0) return;
        dotsWrap.innerHTML = '';
        this.heroSlides.forEach((slide, idx) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'dot' + (idx === this.heroSlideIndex ? ' active' : '');
            dot.setAttribute('aria-label', `Featured ${idx + 1}: ${slide.title || ''}`);
            dot.onclick = (e) => {
                e.stopPropagation();
                const dir = idx >= this.heroSlideIndex ? 1 : -1;
                this.goToHeroSlide(idx, dir);
            };
            dotsWrap.appendChild(dot);
        });
    }

    stepHeroSlide(delta) {
        if (!this.heroSlides || this.heroSlides.length <= 1) {
            this.buildHeroSlides();
        }
        if (!this.heroSlides || this.heroSlides.length <= 1) return;
        const len = this.heroSlides.length;
        const nextIdx = (this.heroSlideIndex + delta + len) % len;
        this.goToHeroSlide(nextIdx, delta >= 0 ? 1 : -1);
    }

    goToHeroSlide(index, direction = 1) {
        if (!this.heroSlides || !this.heroSlides[index]) return;
        clearTimeout(this.heroVideoTimer);
        this.stopBackgroundVideo();

        this.heroSlideIndex = index;
        const item = this.heroSlides[index];
        this.updateHeroDisplay(item, false);
        this.renderHeroDots();

        const banner = document.getElementById('hero-billboard');
        if (banner) {
            const cls = direction >= 0 ? 'hero-anim-next' : 'hero-anim-prev';
            banner.classList.remove('hero-anim-next', 'hero-anim-prev');
            void banner.offsetWidth; // restart keyframe
            banner.classList.add(cls);
        }
    }

    // ==========================================================
    // DYNAMIC HERO HOVER & VIDEO BACKGROUND SYSTEM
    // ==========================================================
    updateHeroDisplay(item, isPreview = false) {
        if (!item) return;
        this.currentHero = item;
        const banner = document.getElementById('hero-billboard');
        const title = document.getElementById('hero-title');
        const overview = document.getElementById('hero-overview');
        const typeBadge = document.getElementById('hero-type-badge');
        const duration = document.getElementById('hero-duration');
        const match = document.getElementById('hero-match');
        const year = document.getElementById('hero-year');
        const age = document.getElementById('hero-age');
        const genres = document.getElementById('hero-genres');
        const previewTag = document.getElementById('live-preview-tag');

        // Clean Netflix metadata row elements
        const typeClean = document.getElementById('hero-type-clean');
        const genreClean = document.getElementById('hero-genre-clean');
        const yearClean = document.getElementById('hero-year-clean');
        const durationClean = document.getElementById('hero-duration-clean');
        const ageClean = document.getElementById('hero-age-clean');
        const badgeLabel = document.getElementById('hero-badge-label');

        const isSeries = item.type === 'series';
        const primaryGenre = item.genres ? item.genres.split(',')[0].trim() : (isSeries ? 'Thriller' : 'Action');
        const cleanYear = item.year ? item.year.replace(/[–-].*$/, '') : '2025';
        const cleanDuration = item.duration || (isSeries ? '3 seasons' : '2h 15m');
        const cleanAge = item.age || (isSeries ? 'TV-MA' : '18+');

        if (title) title.textContent = item.title;
        if (overview) overview.textContent = item.overview;
        if (typeBadge) typeBadge.textContent = isSeries ? 'SERIES' : 'ORIGINAL';
        if (duration) duration.textContent = cleanDuration;
        if (match) match.textContent = item.match || '98% Match';
        if (year) year.textContent = cleanYear;
        if (age) age.textContent = cleanAge;
        if (genres) genres.textContent = item.genres || 'Action • Sci-Fi';

        if (typeClean) typeClean.textContent = isSeries ? 'Show' : 'Movie';
        if (genreClean) genreClean.textContent = primaryGenre;
        if (yearClean) yearClean.textContent = cleanYear;
        if (durationClean) durationClean.textContent = cleanDuration;
        if (ageClean) ageClean.textContent = cleanAge;

        if (badgeLabel) {
            if (item.id === 'tt10919420') {
                badgeLabel.textContent = 'Coming June 27';
            } else if (item.year && parseInt(item.year, 10) >= 2025) {
                badgeLabel.textContent = 'Trending 2025';
            } else {
                badgeLabel.textContent = 'Top Pick Today';
            }
        }

        if (previewTag) {
            if (isPreview) previewTag.classList.remove('hidden');
            else previewTag.classList.add('hidden');
        }

        if (banner) {
            const bgUrl = item.background || `https://images.metahub.space/background/medium/${item.id}/img`;
            const backdropImg = document.getElementById('hero-backdrop-img');
            if (backdropImg) {
                backdropImg.style.backgroundImage = `url('${bgUrl}')`;
            } else {
                banner.style.backgroundImage = `url('${bgUrl}')`;
            }
        }
    }

    onHoverCard(item) {
        // In TV Lite Mode, skip heavy Hero image swap & YouTube background iframe on every D-Pad focus
        if (this.isLiteMode) return;

        clearTimeout(this.videoTimer);
        clearTimeout(this.heroVideoTimer);

        // Update Billboard text and backdrop immediately
        this.updateHeroDisplay(item, true);

        // Trigger ambient background video trailer after 450ms hover
        this.videoTimer = setTimeout(() => {
            this.playBackgroundVideo(item);
        }, 450);
    }

    onLeaveCard() {
        if (this.isLiteMode) return;
        clearTimeout(this.videoTimer);
        clearTimeout(this.heroVideoTimer);
        this.stopBackgroundVideo();
        const previewTag = document.getElementById('live-preview-tag');
        if (previewTag) previewTag.classList.add('hidden');
    }

    async playBackgroundVideo(item) {
        if (this.isLiteMode) return;
        const videoLayer = document.getElementById('hero-video-layer');
        const backdropImg = document.getElementById('hero-backdrop-img');
        const previewTag = document.getElementById('live-preview-tag');
        if (!videoLayer || !item) return;

        const currentReqId = item.id;
        this.activeVideoReqId = currentReqId;

        // Clean previous video/iframe immediately
        videoLayer.innerHTML = '';

        // 1. Check known explicit dictionary or item property
        let trailerKey = item.trailerKey;
        if (!trailerKey && typeof KNOWN_TRAILERS !== 'undefined' && KNOWN_TRAILERS[item.id]) {
            trailerKey = KNOWN_TRAILERS[item.id];
            item.trailerKey = trailerKey;
        }

        // 2. If no key, query Cinemeta metadata API directly for authentic YouTube trailer ID
        if (!trailerKey && item.id) {
            try {
                const mediaType = item.type || 'movie';
                const metaRes = await fetch(`https://v3-cinemeta.strem.io/meta/${mediaType}/${item.id}.json`);
                if (metaRes.ok) {
                    const metaData = await metaRes.json();
                    const meta = metaData && metaData.meta;
                    if (meta) {
                        if (meta.trailerStreams && meta.trailerStreams.length > 0 && meta.trailerStreams[0].ytId) {
                            trailerKey = meta.trailerStreams[0].ytId;
                        } else if (meta.trailers && meta.trailers.length > 0 && meta.trailers[0].source) {
                            trailerKey = meta.trailers[0].source;
                        }
                        if (trailerKey) item.trailerKey = trailerKey;
                    }
                }
            } catch (err) {
                console.warn('Trailer meta fetch error:', err);
            }
        }

        // If another item was hovered while fetching, abort
        if (this.activeVideoReqId !== currentReqId) return;

        // 3. Build embed URL: If key found, use direct playlist loop. If not, use YouTube dynamic search query for THAT movie!
        let embedSrc = '';
        if (trailerKey) {
            embedSrc = `https://www.youtube-nocookie.com/embed/${trailerKey}?autoplay=1&mute=1&controls=0&showinfo=0&rel=0&iv_load_policy=3&disablekb=1&modestbranding=1&fs=0&loop=1&playlist=${trailerKey}&playsinline=1&enablejsapi=1`;
        } else {
            const cleanTitle = (item.title || '').replace(/[^\w\s]/gi, '').trim();
            const searchQuery = encodeURIComponent(`${cleanTitle} ${item.year || ''} official trailer`);
            embedSrc = `https://www.youtube-nocookie.com/embed?listType=search&list=${searchQuery}&autoplay=1&mute=1&controls=0&showinfo=0&rel=0&iv_load_policy=3&disablekb=1&modestbranding=1&fs=0&loop=1&playsinline=1&enablejsapi=1`;
        }

        const iframe = document.createElement('iframe');
        iframe.id = 'hero-preview-iframe';
        iframe.src = embedSrc;
        iframe.title = `${item.title || 'Movie'} Trailer`;
        iframe.allow = 'autoplay; encrypted-media';
        iframe.tabIndex = -1;
        iframe.style.cssText = 'position: absolute; top: 50%; left: 50%; width: 140%; height: 140%; transform: translate(-50%, -50%) scale(1.35); pointer-events: none; border: none; outline: none; display: block;';

        iframe.onload = () => {
            if (this.activeVideoReqId !== currentReqId) return;
            videoLayer.classList.add('active');
            if (previewTag) previewTag.classList.remove('hidden');
            if (backdropImg) backdropImg.style.opacity = '0';
        };

        videoLayer.appendChild(iframe);

        // Immediate fallback activation so video transitions smoothly
        setTimeout(() => {
            if (this.activeVideoReqId === currentReqId) {
                videoLayer.classList.add('active');
                if (backdropImg) backdropImg.style.opacity = '0';
                if (previewTag) previewTag.classList.remove('hidden');
            }
        }, 350);
    }

    stopBackgroundVideo() {
        this.activeVideoReqId = null;
        const videoLayer = document.getElementById('hero-video-layer');
        const backdropImg = document.getElementById('hero-backdrop-img');
        const previewTag = document.getElementById('live-preview-tag');
        if (!videoLayer) return;
        videoLayer.classList.remove('active');
        videoLayer.innerHTML = '';
        if (backdropImg) backdropImg.style.opacity = '1';
        if (previewTag) previewTag.classList.add('hidden');
    }

    setupSoundToggle() {
        const btn = document.getElementById('hero-sound-btn');
        if (!btn) return;

        btn.onclick = (e) => {
            e.stopPropagation();
            this.isMuted = !this.isMuted;
            const iconMuted = btn.querySelector('.sound-icon-muted');
            const iconUnmuted = btn.querySelector('.sound-icon-unmuted');

            if (this.isMuted) {
                iconMuted?.classList.remove('hidden');
                iconUnmuted?.classList.add('hidden');
            } else {
                iconMuted?.classList.add('hidden');
                iconUnmuted?.classList.remove('hidden');
            }

            const iframe = document.getElementById('hero-preview-iframe');
            if (iframe && iframe.contentWindow) {
                iframe.contentWindow.postMessage(
                    JSON.stringify({
                        event: 'command',
                        func: this.isMuted ? 'mute' : 'unMute'
                    }),
                    '*'
                );
            }
            const videoEl = document.getElementById('hero-preview-video');
            if (videoEl) {
                videoEl.muted = this.isMuted;
            }
        };
    }

    // ==========================================================
    // CARD ATTACHMENTS WITH HOVER & INTERACTIVITY
    // ==========================================================
    attachCardInteractions(card, item) {
        // Hover: updates Hero Billboard and triggers video background!
        card.onmouseenter = () => this.onHoverCard(item);
        card.onmouseleave = () => this.onLeaveCard();

        // Focus (TV Remote navigation): also previews on Hero Billboard!
        card.onfocus = () => this.onHoverCard(item);
        card.onblur = () => this.onLeaveCard();

        // Click / Enter: opens the interactive Preview & Recommendations modal!
        card.onclick = (e) => {
            if (e) {
                e.preventDefault();
                e.stopPropagation();
            }
            this.onLeaveCard();
            this.openInfoModal(item);
        };
        card.onkeydown = (e) => {
            if (e.key === 'Enter') {
                if (e) e.preventDefault();
                this.onLeaveCard();
                this.openInfoModal(item);
            }
        };
    }

    renderNextWatchRail() {
        const nextWatchContainer = document.getElementById('next-watch-rail');
        if (!nextWatchContainer) return;
        const maxCards = this.isLiteMode ? 10 : 18;
        const history = window.netflixPlayer ? window.netflixPlayer.getHistory() : [];
        const nextWatchPool = [];
        if (history && history.length > 0) {
            nextWatchPool.push(...history);
        }
        const seriesPool = (this.popularSeries && this.popularSeries.length > 0) ? this.popularSeries : POPULAR_TV_SERIES;
        seriesPool.forEach(item => {
            if (!nextWatchPool.some(x => x.id === item.id)) {
                nextWatchPool.push(item);
            }
        });
        this.renderStandardRail(nextWatchPool.slice(0, maxCards), nextWatchContainer);
    }

    renderAllRails() {
        const maxCards = this.isLiteMode ? 10 : 18;
        this.renderNextWatchRail();
        this.renderLatestBlockbustersRail((this.latestMovies || []).slice(0, maxCards), document.getElementById('latest-rail'));
        this.renderTop10Rail((this.top10Movies || []).slice(0, 10), document.getElementById('top10-rail'));
        this.renderStandardRail((this.malaysiaMovies || []).slice(0, maxCards), document.getElementById('malaysia-rail'));
        this.renderStandardRail((this.trendingMovies || []).slice(0, maxCards), document.getElementById('trending-rail'));
        this.renderStandardRail((this.popularSeries || []).slice(0, maxCards), document.getElementById('tvseries-rail'));
        this.renderStandardRail((this.actionMovies || []).slice(0, maxCards), document.getElementById('action-rail'));
        this.renderStandardRail((this.scifiMovies || []).slice(0, maxCards), document.getElementById('scifi-rail'));
        this.renderStandardRail((this.horrorMovies || []).slice(0, maxCards), document.getElementById('horror-rail'));
        this.renderStandardRail((this.dramaMovies || []).slice(0, maxCards), document.getElementById('drama-rail'));
    }

    renderLatestBlockbustersRail(items, container) {
        if (!container) return;
        container.innerHTML = '';
        (items || []).forEach(item => {
            if (!item) return;
            const card = document.createElement('div');
            card.className = 'vision-card-portrait latest-expand-card';
            card.tabIndex = 0;
            const posterSrc = getBestPosterUrl(item);
            const isSeries = item.type === 'series';
            const subLabel = isSeries 
                ? (item.year || 'Series')
                : (item.duration || item.year || '2025');

            card.innerHTML = `
                <img class="card-poster" src="${posterSrc}" alt="${item.title}" loading="lazy" decoding="async" referrerpolicy="no-referrer"
                     data-id="${item.id}" data-title="${encodeURIComponent(item.title)}" data-year="${item.year || ''}" onerror="window.handleImgError(this)">
                <div class="vision-card-gradient"></div>

                <!-- Floating Center Play Icon on Hover -->
                <div class="card-center-play-badge">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><polygon points="7 5 19 12 7 19 7 5"/></svg>
                </div>

                <div class="vision-card-meta">
                    <div class="card-category-tag">
                        <span class="n-mark">D</span>
                        <span>${isSeries ? 'SERIES' : 'BLOCKBUSTER'}</span>
                        <span style="margin-left:auto;color:#ffffff;background:var(--netflix-red);padding:2px 7px;border-radius:6px;font-size:0.62rem;font-weight:800;">${item.year || 'NEW'}</span>
                    </div>

                    <h3 class="card-title-text">${item.title}</h3>

                    <div class="card-score-row">
                        <span class="badge-match">${item.match || `${item.matchScore || 98}% Match`}</span>
                        <span style="color:rgba(255,255,255,0.7);font-size:0.75rem;">${subLabel}</span>
                        ${item.age ? `<span style="border:1px solid rgba(255,255,255,0.3);padding:1px 5px;border-radius:4px;font-size:0.66rem;color:#ddd;">${item.age}</span>` : ''}
                    </div>

                    <p class="card-genre-sub">${item.genres || 'Action • Adventure'}</p>

                    <!-- Expand Content Body on Hover -->
                    <div class="card-hover-expand-content">
                        <p class="card-expand-overview">${item.overview || 'Explore this latest blockbuster release on DevFlix.'}</p>
                        <div class="card-expand-actions">
                            <button class="card-expand-play-btn" title="Watch Now">
                                <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>
                                <span>Play</span>
                            </button>
                            <button class="card-expand-info-btn" title="More Info">
                                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                            </button>
                        </div>
                    </div>
                </div>
            `;

            // Play button click inside expanded card
            const playBtn = card.querySelector('.card-expand-play-btn');
            if (playBtn) {
                playBtn.onclick = (e) => {
                    e.stopPropagation();
                    if (window.netflixPlayer) window.netflixPlayer.play(item);
                };
            }

            // More info button click inside expanded card
            const infoBtn = card.querySelector('.card-expand-info-btn');
            if (infoBtn) {
                infoBtn.onclick = (e) => {
                    e.stopPropagation();
                    this.openInfoModal(item);
                };
            }

            this.attachCardInteractions(card, item);
            container.appendChild(card);
        });
    }

    renderTop10Rail(items, container) {
        if (!container) return;
        container.innerHTML = '';
        items.forEach((item, index) => {
            const card = document.createElement('div');
            card.className = 'vision-mini-card';
            card.tabIndex = 0;
            const rank = index + 1;
            const posterSrc = getBestPosterUrl(item);

            card.innerHTML = `
                <div class="top10-rank-pill">#${rank}</div>
                <img class="mini-poster" src="${posterSrc}" alt="${item.title}" loading="lazy" decoding="async" referrerpolicy="no-referrer"
                     data-id="${item.id}" data-title="${encodeURIComponent(item.title)}" data-year="${item.year || ''}" onerror="window.handleImgError(this)">
                <div class="mini-card-gradient"></div>
                <div class="mini-card-info">
                    <span class="tag">#${rank} TODAY</span>
                    <h4 class="title">${item.title}</h4>
                    <span class="genre">${item.match || '98% Match'} • ${item.year}</span>
                </div>
            `;

            this.attachCardInteractions(card, item);
            container.appendChild(card);
        });
    }

    renderStandardRail(items, container) {
        if (!container) return;
        container.innerHTML = '';
        items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'vision-mini-card';
            card.tabIndex = 0;
            const posterSrc = getBestPosterUrl(item);
            const typeLabel = item.type === 'series' ? 'SERIES' : 'FILM';

            card.innerHTML = `
                <img class="mini-poster" src="${posterSrc}" alt="${item.title}" loading="lazy" decoding="async" referrerpolicy="no-referrer"
                     data-id="${item.id}" data-title="${encodeURIComponent(item.title)}" data-year="${item.year || ''}" onerror="window.handleImgError(this)">
                <div class="mini-card-gradient"></div>
                <div class="mini-card-info">
                    <span class="tag">${typeLabel}</span>
                    <h4 class="title">${item.title}</h4>
                    <span class="genre">${item.genres ? item.genres.split(',')[0] : 'Feature'} • ${item.year}</span>
                </div>
            `;

            this.attachCardInteractions(card, item);
            container.appendChild(card);
        });
    }

    renderFeaturedSidePosters() {
        const sideContainer = document.getElementById('featured-side-posters');
        if (!sideContainer) return;
        sideContainer.innerHTML = '';

        // Continue Watching: prioritize user's actual watch history if available, else API popular series!
        const history = window.netflixPlayer ? window.netflixPlayer.getHistory() : [];
        const sideTitles = [];

        if (history && history.length > 0) {
            sideTitles.push(...history.slice(0, 2));
        }

        const pool = (this.popularSeries && this.popularSeries.length > 0) ? this.popularSeries : POPULAR_TV_SERIES;
        const fallbacks = [
            pool[0],
            pool[1],
            pool[2],
            POPULAR_TV_SERIES[0],
            POPULAR_TV_SERIES[1]
        ].filter(Boolean);

        for (const fb of fallbacks) {
            if (sideTitles.length >= 2) break;
            if (fb && !sideTitles.some(s => s.id === fb.id)) {
                sideTitles.push(fb);
            }
        }

        sideTitles.forEach((item, index) => {
            if (!item) return;
            const card = document.createElement('div');
            card.className = 'vision-card-portrait';
            card.tabIndex = 0;
            const posterSrc = getBestPosterUrl(item);
            const progressPct = item.progress || (index === 0 ? '72%' : '45%');
            const subLabel = item.type === 'series' 
                ? (item.season ? `S${item.season}:E${item.episode || 1} • Resume` : '45m left')
                : (item.duration || '2h 10m');

            card.innerHTML = `
                <img class="card-poster" src="${posterSrc}" alt="${item.title}" loading="lazy" decoding="async" referrerpolicy="no-referrer"
                     data-id="${item.id}" data-title="${encodeURIComponent(item.title)}" data-year="${item.year || ''}" onerror="window.handleImgError(this)">
                <div class="vision-card-gradient"></div>

                <!-- Floating Center Play Icon on Hover -->
                <div class="card-center-play-badge">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><polygon points="7 5 19 12 7 19 7 5"/></svg>
                </div>

                <div class="vision-card-meta">
                    <!-- Progress Bar for Continue Watching -->
                    <div class="card-watch-progress" title="${progressPct} watched">
                        <div class="card-watch-progress-fill" style="width: ${progressPct};"></div>
                    </div>

                    <div class="card-category-tag">
                        <span class="n-mark">D</span>
                        <span>${item.type === 'series' ? 'SERIES' : 'FILM'}</span>
                        <span style="margin-left:auto;color:var(--netflix-red);font-weight:800;font-size:0.68rem;letter-spacing:1px;">RESUME</span>
                    </div>

                    <h3 class="card-title-text">${item.title}</h3>

                    <div class="card-score-row">
                        <span class="badge-match">${item.match || '98% Match'}</span>
                        <span style="color:rgba(255,255,255,0.7);font-size:0.75rem;">${subLabel}</span>
                    </div>

                    <p class="card-genre-sub">${item.genres || 'Action • Sci-Fi'}</p>

                    <!-- Expand Content Body on Hover -->
                    <div class="card-hover-expand-content">
                        <p class="card-expand-overview">${item.overview || 'Continue watching where you left off.'}</p>
                        <div class="card-expand-actions">
                            <button class="card-expand-play-btn" title="Resume Playback">
                                <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>
                                <span>Play</span>
                            </button>
                            <button class="card-expand-info-btn" title="More Info">
                                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                            </button>
                        </div>
                    </div>
                </div>
            `;

            // Play button click inside expanded card
            const playBtn = card.querySelector('.card-expand-play-btn');
            if (playBtn) {
                playBtn.onclick = (e) => {
                    e.stopPropagation();
                    if (window.netflixPlayer) window.netflixPlayer.play(item);
                };
            }

            // More info button click inside expanded card
            const infoBtn = card.querySelector('.card-expand-info-btn');
            if (infoBtn) {
                infoBtn.onclick = (e) => {
                    e.stopPropagation();
                    this.openInfoModal(item);
                };
            }

            this.attachCardInteractions(card, item);
            sideContainer.appendChild(card);
        });
    }

    // ==========================================================
    // GENRE & COUNTRY / REGION FILTERING & SORTING LOGIC
    // ==========================================================
    setupGenreFilter() {
        const pills = document.querySelectorAll('.glass-pill, .genre-pill');
        pills.forEach(pill => {
            pill.onclick = () => {
                pills.forEach(p => p.classList.remove('active'));
                pill.classList.add('active');

                this.currentYear = 'all';

                if (pill.dataset.year) {
                    this.currentYear = pill.dataset.year;
                    this.currentCountry = 'all';
                    this.currentGenre = 'all';
                } else if (pill.dataset.country) {
                    this.currentCountry = pill.dataset.country;
                    this.currentGenre = 'all';
                } else {
                    this.currentGenre = pill.dataset.genre || 'all';
                    this.currentCountry = 'all';
                }

                this.displayedCount = 30;
                this.applyFilterAndSort();

                // Live dynamic fetch for Malaysia titles from Cinemeta API if Malaysia selected
                if (this.currentCountry === 'Malaysia') {
                    this.fetchMalaysiaCatalog();
                } else if (this.currentGenre !== 'all') {
                    this.fetchGenreCatalog(this.currentGenre);
                }
            };
        });
    }

    async fetchMalaysiaCatalog() {
        if (this.fetchedMalaysia) return;
        this.fetchedMalaysia = true;

        try {
            const queries = ['Malaysia', 'Malay', 'Melayu'];
            const promises = queries.map(q => 
                fetch(`https://v3-cinemeta.strem.io/catalog/movie/top/search=${encodeURIComponent(q)}.json`)
                    .then(r => r.json())
                    .then(d => (d && Array.isArray(d.metas)) ? d.metas : [])
                    .catch(() => [])
            );

            const allResults = await Promise.all(promises);
            const flatMetas = allResults.flat();

            if (flatMetas.length > 0) {
                const formatted = flatMetas.map(m => {
                    const item = formatCinemetaItem(m, 'movie');
                    item.country = 'Malaysia';
                    return item;
                });
                this.malaysiaMovies = this.deduplicateTitles([...this.malaysiaMovies, ...formatted]);
                this.allTitles = this.deduplicateTitles([...this.allTitles, ...formatted]);

                if (this.currentCountry === 'Malaysia') {
                    this.applyFilterAndSort();
                }
                const myRail = document.getElementById('malaysia-rail');
                if (myRail) {
                    this.renderStandardRail(this.malaysiaMovies, myRail);
                }
            }
        } catch (e) {
            console.warn('Error fetching live Malaysia catalog:', e);
        }
    }

    async fetchGenreCatalog(genre) {
        if (!this.fetchedGenres) this.fetchedGenres = new Set();
        const gKey = genre.toLowerCase();
        if (this.fetchedGenres.has(gKey)) return;
        this.fetchedGenres.add(gKey);

        const filteredCount = document.getElementById('filtered-count');
        if (filteredCount && this.currentGenre.toLowerCase() === gKey) {
            filteredCount.textContent = `Fetching live ${genre} catalog from Cinemeta...`;
        }

        try {
            const [p1, p2] = await Promise.all([
                fetch(`https://v3-cinemeta.strem.io/catalog/movie/top/genre=${encodeURIComponent(genre)}.json`).then(r => r.json()).catch(() => ({})),
                fetch(`https://v3-cinemeta.strem.io/catalog/movie/top/genre=${encodeURIComponent(genre)}/skip=50.json`).then(r => r.json()).catch(() => ({}))
            ]);

            const m1 = (p1 && Array.isArray(p1.metas)) ? p1.metas : [];
            const m2 = (p2 && Array.isArray(p2.metas)) ? p2.metas : [];
            const combined = [...m1, ...m2];

            if (combined.length > 0) {
                const formatted = combined.map(m => formatCinemetaItem(m, 'movie'));
                this.allTitles = this.deduplicateTitles([...this.allTitles, ...formatted]);

                if (this.currentGenre.toLowerCase() === gKey) {
                    this.applyFilterAndSort();
                }
            }
        } catch (e) {
            console.warn('Error fetching live genre catalog:', genre, e);
        }
    }

    setupLoadMore() {
        const loadMoreBtn = document.getElementById('load-more-btn');
        if (loadMoreBtn) {
            loadMoreBtn.onclick = (e) => {
                e.preventDefault();
                this.displayedCount += 30;
                this.applyFilterAndSort();
            };
        }
    }

    setupSortControls() {
        const dropdown = document.getElementById('sort-dropdown');
        if (dropdown) {
            dropdown.onchange = () => {
                this.currentSort = dropdown.value;
                this.displayedCount = 30;
                if (this.currentSort === 'title') {
                    this.browseAtoZ('all');
                } else {
                    this.applyFilterAndSort();
                }
            };
        }
    }

    // ==========================================================
    // A - Z ALPHABETICAL DIRECTORY & BULK API CRAWLER
    // ==========================================================
    setupAtoZControls() {
        // Individual letter pills
        document.querySelectorAll('.atoz-letter-pill').forEach(btn => {
            btn.onclick = (e) => {
                e.preventDefault();
                const atozSearch = document.getElementById('atoz-search-input');
                if (atozSearch) atozSearch.value = '';
                const letter = btn.getAttribute('data-letter') || 'all';
                this.browseAtoZ(letter);
            };
        });

        // Dedicated A - Z Instant Search Box
        const atozSearch = document.getElementById('atoz-search-input');
        if (atozSearch) {
            let searchTimer = null;
            atozSearch.oninput = () => {
                clearTimeout(searchTimer);
                searchTimer = setTimeout(() => {
                    const q = atozSearch.value.trim();
                    if (!q) {
                        const activeLetterBtn = document.querySelector('.atoz-letter-pill.active');
                        const letter = activeLetterBtn ? activeLetterBtn.getAttribute('data-letter') : 'all';
                        this.browseAtoZ(letter);
                    } else {
                        this.searchAtoZ(q);
                    }
                }, 200);
            };

            atozSearch.onkeydown = (e) => {
                if (e.key === 'Escape') {
                    atozSearch.value = '';
                    this.browseAtoZ('all');
                }
            };
        }

        // "Fetch All A-Z" bulk crawler button
        const fetchAllBtn = document.getElementById('atoz-fetch-all-btn');
        if (fetchAllBtn) {
            fetchAllBtn.onclick = (e) => {
                e.preventDefault();
                this.fetchAllAtoZMovies();
            };
        }
    }

    searchAtoZ(query) {
        const filteredSection = document.getElementById('filtered-view-section');
        const filteredGrid = document.getElementById('filtered-grid');
        const filteredTitle = document.getElementById('filtered-view-title');
        const filteredCount = document.getElementById('filtered-count');
        const loadMoreBtn = document.getElementById('load-more-btn');
        const regularSections = document.querySelectorAll('.spatial-section:not(#filtered-view-section)');

        regularSections.forEach(sec => sec.classList.add('hidden'));
        if (filteredSection) filteredSection.classList.remove('hidden');

        document.querySelectorAll('.atoz-letter-pill').forEach(btn => btn.classList.remove('active'));

        const q = query.toLowerCase();
        const matches = this.allTitles.filter(t => 
            (t.title && t.title.toLowerCase().includes(q)) ||
            (t.genres && t.genres.toLowerCase().includes(q))
        ).sort((a, b) => a.title.localeCompare(b.title));

        if (filteredTitle) filteredTitle.textContent = `🔍 A - Z Search: "${query}"`;
        if (filteredCount) filteredCount.textContent = `(${matches.length} titles found)`;

        if (filteredGrid) {
            filteredGrid.innerHTML = '';
            if (matches.length === 0) {
                filteredGrid.innerHTML = `
                    <div style="grid-column: 1/-1; text-align: center; padding: 3rem 1rem; color: #a3a3a3;">
                        <p style="font-size: 1.15rem; font-weight: 700; color: #ffffff;">No titles found for "${query}"</p>
                        <p style="font-size: 0.85rem; margin-top: 0.4rem;">Try searching another keyword or browsing by letter.</p>
                    </div>
                `;
            } else {
                matches.forEach(item => {
                    const card = document.createElement('div');
                    card.className = 'vision-mini-card';
                    card.tabIndex = 0;
                    card.style.flex = 'unset';
                    card.style.width = '100%';
                    card.style.minWidth = '0';
                    card.style.height = '270px';
                    card.style.cursor = 'pointer';
                    const posterSrc = getBestPosterUrl(item);
                    const typeLabel = item.type === 'series' ? 'SERIES' : 'FILM';

                    card.innerHTML = `
                        <img class="mini-poster" src="${posterSrc}" alt="${item.title}" loading="lazy" referrerpolicy="no-referrer"
                             data-id="${item.id}" data-title="${encodeURIComponent(item.title)}" data-year="${item.year || ''}" onerror="window.handleImgError(this)">
                        <div class="mini-card-gradient"></div>
                        <div class="mini-card-info">
                            <span class="tag">${typeLabel}</span>
                            <h4 class="title">${item.title}</h4>
                            <span class="genre">${item.match || '98% Match'} • ${item.year}</span>
                        </div>
                    `;

                    this.attachCardInteractions(card, item);
                    filteredGrid.appendChild(card);
                });
            }
        }

        if (loadMoreBtn) loadMoreBtn.classList.add('hidden');
    }

    browseAtoZ(letter = 'all') {
        const atozBar = document.getElementById('atoz-bar');
        if (atozBar) atozBar.classList.remove('hidden');

        const filteredSection = document.getElementById('filtered-view-section');
        const filteredGrid = document.getElementById('filtered-grid');
        const filteredTitle = document.getElementById('filtered-view-title');
        const filteredCount = document.getElementById('filtered-count');
        const loadMoreBtn = document.getElementById('load-more-btn');
        const regularSections = document.querySelectorAll('.spatial-section:not(#filtered-view-section)');

        regularSections.forEach(sec => sec.classList.add('hidden'));
        if (filteredSection) filteredSection.classList.remove('hidden');

        // Update active letter button
        document.querySelectorAll('.atoz-letter-pill').forEach(btn => {
            if (btn.getAttribute('data-letter') === letter) btn.classList.add('active');
            else btn.classList.remove('active');
        });

        // Filter and sort titles
        let matches = [];
        if (letter === 'all') {
            matches = [...this.allTitles].sort((a, b) => (a.title || '').localeCompare(b.title || ''));
            if (filteredTitle) filteredTitle.textContent = 'A - Z Directory (All Titles)';
        } else if (letter === 'num') {
            matches = this.allTitles.filter(item => {
                const clean = (item.title || '').replace(/^(the|a|an)\s+/i, '').trim();
                return /^[0-9]/.test(clean);
            }).sort((a, b) => (a.title || '').localeCompare(b.title || ''));
            if (filteredTitle) filteredTitle.textContent = 'A - Z Directory: Numeric (#)';
        } else {
            const targetChar = letter.toUpperCase();
            matches = this.allTitles.filter(item => {
                const titleStr = item.title || '';
                const clean = titleStr.replace(/^(the|a|an)\s+/i, '').trim().toUpperCase();
                return clean.startsWith(targetChar) || titleStr.toUpperCase().startsWith(targetChar);
            }).sort((a, b) => (a.title || '').localeCompare(b.title || ''));
            if (filteredTitle) filteredTitle.textContent = `A - Z Directory: Letter "${targetChar}"`;

            // If few or no results found, automatically fetch from Cinemeta API once!
            if (matches.length < 15) {
                this.fetchSpecificLetter(letter);
            }
        }

        if (filteredCount) filteredCount.textContent = `${matches.length} Titles`;

        if (filteredGrid) {
            filteredGrid.innerHTML = '';
            if (matches.length === 0) {
                filteredGrid.innerHTML = `
                    <div style="grid-column: 1/-1; text-align: center; padding: 3rem 1rem; color: #a3a3a3;">
                        <p style="font-size: 1.15rem; font-weight: 700; color: #ffffff;">Pulling titles for "${letter.toUpperCase()}" from API...</p>
                        <p style="font-size: 0.85rem; margin-top: 0.4rem;">Connecting to Cinemeta Live Index...</p>
                        <div class="skeleton-card-pulse" style="width: 175px; height: 255px; margin: 1.5rem auto; border-radius: 18px;"></div>
                    </div>
                `;
            } else {
                matches.forEach(item => {
                    const card = document.createElement('div');
                    card.className = 'vision-mini-card';
                    card.tabIndex = 0;
                    card.style.flex = 'unset';
                    card.style.width = '100%';
                    card.style.minWidth = '0';
                    card.style.height = '270px';
                    card.style.cursor = 'pointer';
                    const posterSrc = getBestPosterUrl(item);
                    const typeLabel = item.type === 'series' ? 'SERIES' : 'FILM';

                    card.innerHTML = `
                        <img class="mini-poster" src="${posterSrc}" alt="${item.title}" loading="lazy" referrerpolicy="no-referrer"
                             data-id="${item.id}" data-title="${encodeURIComponent(item.title || '')}" data-year="${item.year || ''}" onerror="window.handleImgError(this)">
                        <div class="mini-card-gradient"></div>
                        <div class="mini-card-info">
                            <span class="tag">${typeLabel}</span>
                            <h4 class="title">${item.title}</h4>
                            <span class="genre">${item.match || '98% Match'} • ${item.year}</span>
                        </div>
                    `;

                    this.attachCardInteractions(card, item);
                    filteredGrid.appendChild(card);
                });
            }
        }

        if (loadMoreBtn) loadMoreBtn.classList.add('hidden');
        filteredSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    async fetchSpecificLetter(letter) {
        if (!this.fetchedLetters) this.fetchedLetters = new Set();
        const lKey = String(letter).toUpperCase();
        if (this.fetchedLetters.has(lKey)) return;
        this.fetchedLetters.add(lKey);

        try {
            const res = await fetch(`https://v3-cinemeta.strem.io/catalog/movie/top/search=${encodeURIComponent(letter)}.json`);
            if (res.ok) {
                const data = await res.json();
                if (data && Array.isArray(data.metas) && data.metas.length > 0) {
                    const formatted = data.metas.map(m => formatCinemetaItem(m, 'movie'));
                    this.allTitles = this.deduplicateTitles([...this.allTitles, ...formatted]);

                    // If user is still viewing this letter, refresh results view!
                    const activeLetterBtn = document.querySelector('.atoz-letter-pill.active');
                    if (activeLetterBtn && activeLetterBtn.getAttribute('data-letter') === letter) {
                        this.browseAtoZ(letter);
                    }
                }
            }
        } catch (e) {}
    }

    async fetchAllAtoZMovies() {
        const label = document.getElementById('atoz-fetch-label');
        const btn = document.getElementById('atoz-fetch-all-btn');
        if (label) label.textContent = 'Fetching A-Z (0%)...';
        if (btn) btn.style.pointerEvents = 'none';

        const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
        const fetchCatalog = async (url) => {
            try {
                const res = await fetch(url);
                if (res.ok) {
                    const data = await res.json();
                    return (data && Array.isArray(data.metas)) ? data.metas : [];
                }
            } catch (e) {}
            return [];
        };

        let newItems = [];
        const batchSize = 5;

        for (let i = 0; i < letters.length; i += batchSize) {
            const batch = letters.slice(i, i + batchSize);
            const pct = Math.round((i / letters.length) * 100);
            if (label) label.textContent = `Fetching A-Z (${pct}%)...`;

            const batchResults = await Promise.all(batch.map(l => 
                fetchCatalog(`https://v3-cinemeta.strem.io/catalog/movie/top/search=${encodeURIComponent(l)}.json`)
            ));

            batchResults.forEach(metas => {
                if (metas && metas.length > 0) {
                    const formatted = metas.map(m => formatCinemetaItem(m, 'movie'));
                    newItems.push(...formatted);
                }
            });
        }

        // Also fetch skip=50 and skip=100 from top movies & series
        const [p1, p2, p3] = await Promise.all([
            fetchCatalog('https://v3-cinemeta.strem.io/catalog/movie/top/skip=50.json'),
            fetchCatalog('https://v3-cinemeta.strem.io/catalog/movie/top/skip=100.json'),
            fetchCatalog('https://v3-cinemeta.strem.io/catalog/series/top/skip=50.json')
        ]);
        if (p1 && p1.length > 0) newItems.push(...p1.map(m => formatCinemetaItem(m, 'movie')));
        if (p2 && p2.length > 0) newItems.push(...p2.map(m => formatCinemetaItem(m, 'movie')));
        if (p3 && p3.length > 0) newItems.push(...p3.map(m => formatCinemetaItem(m, 'series')));

        this.allTitles = this.deduplicateTitles([...this.allTitles, ...newItems]);

        // Save complete catalog to localStorage cache
        this.saveApiCache({
            latest: this.latestMovies,
            top10: this.top10Movies,
            trending: this.trendingMovies,
            series: this.popularSeries,
            action: this.actionMovies,
            scifi: this.scifiMovies,
            horror: this.horrorMovies,
            drama: this.dramaMovies,
            timestamp: Date.now()
        });

        if (label) label.textContent = `✓ All A-Z Ready (${this.allTitles.length}+ Titles)`;
        if (btn) btn.style.pointerEvents = 'auto';

        // Re-display current letter or view
        const activeLetterBtn = document.querySelector('.atoz-letter-pill.active');
        const activeLetter = activeLetterBtn ? activeLetterBtn.getAttribute('data-letter') : 'all';
        this.browseAtoZ(activeLetter);
    }

    applyFilterAndSort() {
        const filteredSection = document.getElementById('filtered-view-section');
        const filteredGrid = document.getElementById('filtered-grid');
        const filteredTitle = document.getElementById('filtered-view-title');
        const filteredCount = document.getElementById('filtered-count');
        const loadMoreBtn = document.getElementById('load-more-btn');

        // All normal spatial sections (Continue Watching, New & Popular, etc.)
        const regularSections = document.querySelectorAll('.spatial-section:not(#filtered-view-section)');

        if (this.currentGenre === 'all' && this.currentCountry === 'all' && this.currentYear === 'all' && this.currentSort === 'featured') {
            if (filteredSection) filteredSection.classList.add('hidden');
            regularSections.forEach(sec => sec.classList.remove('hidden'));
            return;
        }

        // Hide regular homepage rows when a filter or sort is applied
        regularSections.forEach(sec => sec.classList.add('hidden'));
        if (filteredSection) filteredSection.classList.remove('hidden');

        let results = [...this.allTitles];

        // Filter by Year if selected (e.g. 2026)
        if (this.currentYear !== 'all') {
            results = results.filter(item => String(item.year || '').includes(this.currentYear));
        }

        // Filter by Country if selected
        if (this.currentCountry !== 'all') {
            results = results.filter(item => item.country === this.currentCountry);
        }

        // Filter by Genre if selected
        if (this.currentGenre !== 'all') {
            results = results.filter(item => 
                item.genres && item.genres.toLowerCase().includes(this.currentGenre.toLowerCase())
            );
        }

        // Apply sorting
        if (this.currentSort === 'rating') {
            results.sort((a, b) => (b.matchScore || 90) - (a.matchScore || 90));
        } else if (this.currentSort === 'year') {
            results.sort((a, b) => parseInt(b.year || '2000', 10) - parseInt(a.year || '2000', 10));
        } else if (this.currentSort === 'title') {
            results.sort((a, b) => a.title.localeCompare(b.title));
        }

        if (filteredTitle) {
            let label = 'Filtered Movies';
            if (this.currentCountry !== 'all') {
                const map = { 
                    Malaysia: '🇲🇾 Cinema Malaysia & Nusantara Hits',
                    USA: 'Hollywood Hits', 
                    Korea: 'K-Drama & Korean Cinema', 
                    Japan: 'Anime & Japanese Masterpieces', 
                    UK: 'British Cinema' 
                };
                label = map[this.currentCountry] || this.currentCountry;
            } else if (this.currentGenre !== 'all') {
                label = `${this.currentGenre} Movies & Series`;
            } else if (this.currentSort !== 'featured') {
                const sortNames = { rating: 'Highest Match', year: 'Newest First', title: 'Title A - Z' };
                label = `All Titles Sorted By: ${sortNames[this.currentSort] || this.currentSort}`;
            }
            filteredTitle.textContent = label;
        }

        if (filteredCount) {
            filteredCount.textContent = `Showing ${Math.min(this.displayedCount, results.length)} of ${results.length} titles`;
        }

        const visibleSlice = results.slice(0, this.displayedCount);

        if (loadMoreBtn) {
            loadMoreBtn.style.display = results.length > this.displayedCount ? 'inline-flex' : 'none';
        }

        if (filteredGrid) {
            filteredGrid.innerHTML = '';
            if (results.length === 0) {
                filteredGrid.innerHTML = `<p style="grid-column: 1/-1; color: var(--text-muted); padding: 2rem 0; font-size: 1.1rem;">No titles found in this category.</p>`;
                return;
            }

            visibleSlice.forEach(item => {
                const card = document.createElement('div');
                card.className = 'vision-mini-card';
                card.tabIndex = 0;
                card.style.flex = 'unset';
                card.style.width = '100%';
                card.style.minWidth = '0';
                card.style.height = '270px';
                const posterSrc = getBestPosterUrl(item);
                const typeLabel = item.type === 'series' ? 'SERIES' : 'FILM';

                card.innerHTML = `
                    <img class="mini-poster" src="${posterSrc}" alt="${item.title}" loading="lazy" referrerpolicy="no-referrer"
                         data-id="${item.id}" data-title="${encodeURIComponent(item.title)}" data-year="${item.year || ''}" onerror="window.handleImgError(this)">
                    <div class="mini-card-gradient"></div>
                    <div class="mini-card-info">
                        <span class="tag">${typeLabel}</span>
                        <h4 class="title">${item.title}</h4>
                        <span class="genre">${item.match || '97% Match'} • ${item.year}</span>
                    </div>
                `;

                this.attachCardInteractions(card, item);
                filteredGrid.appendChild(card);
            });
        }

        // Smooth scroll to top of results
        filteredSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // ==========================================================
    // INTERACTIVE PREVIEW MODAL & RECOMMENDED MOVIES
    // ==========================================================
    openInfoModal(media) {
        if (!media) return;
        this.selectedMedia = media;
        const modal = document.getElementById('info-modal');
        if (!modal) return;

        // Close mobile sidebar/drawer if open
        if (typeof this.closeMobileDrawer === 'function') {
            this.closeMobileDrawer();
        }

        const bg = document.getElementById('dialog-hero-bg');
        const title = document.getElementById('dialog-title');
        const overview = document.getElementById('dialog-overview');
        const year = document.getElementById('dialog-year');
        const age = document.getElementById('dialog-age');
        const duration = document.getElementById('dialog-duration');
        const genres = document.getElementById('dialog-genres');
        const match = document.getElementById('dialog-match');

        if (bg) {
            const bgUrl = media.background || (media.id ? `https://images.metahub.space/background/medium/${media.id}/img` : '');
            bg.style.backgroundImage = bgUrl ? `url('${bgUrl}')` : 'none';
        }
        if (title) title.textContent = media.title || 'Untitled';
        if (overview) overview.textContent = media.overview || 'Watch now with ultra-fast multi-server streaming on DevFlix.';
        if (year) year.textContent = media.year || '2025';
        if (age) age.textContent = media.age || '16+';
        if (duration) duration.textContent = media.duration || (media.type === 'series' ? 'TV Series' : '2h 15m');
        if (genres) genres.textContent = media.genres || 'Action, Drama';
        if (match) match.textContent = media.match || '98% Match';

        const playBtn = document.getElementById('dialog-play-btn');
        if (playBtn) {
            playBtn.onclick = (e) => {
                if (e) e.stopPropagation();
                modal.classList.add('hidden');
                if (window.netflixPlayer) window.netflixPlayer.play(media);
            };
        }

        const watchlistBtn = document.getElementById('dialog-watchlist-btn');
        const watchlistText = document.getElementById('dialog-watchlist-text');
        if (watchlistText) {
            try {
                const list = JSON.parse(localStorage.getItem(this.watchlistKey) || '[]');
                const exists = list.some(m => m && m.id === media.id);
                watchlistText.textContent = exists ? '✓ In My List' : '+ My List';
            } catch (e) {
                watchlistText.textContent = '+ My List';
            }
        }
        if (watchlistBtn) {
            watchlistBtn.onclick = (e) => {
                if (e) e.stopPropagation();
                this.toggleWatchlist(media);
            };
        }

        // Watch Trailer Button
        const trailerBtn = document.getElementById('dialog-trailer-btn');
        if (trailerBtn) {
            trailerBtn.onclick = (e) => {
                if (e) e.stopPropagation();
                this.openTrailerModal(media);
            };
        }

        // Show modal immediately
        modal.classList.remove('hidden');
        const dialog = modal.querySelector('.vision-modal-glass, .netflix-dialog');
        if (dialog) dialog.scrollTo({ top: 0, behavior: 'auto' });

        // Safe render of recommended movies
        try {
            this.renderRecommendedInModal(media);
        } catch (err) {
            console.warn('Error rendering modal recommendations:', err);
        }
    }

    async openTrailerModal(media) {
        if (!media) return;
        const modal = document.getElementById('trailer-modal');
        const iframe = document.getElementById('trailer-iframe');
        const titleEl = document.getElementById('trailer-title-display');
        if (!modal || !iframe) return;

        if (titleEl) titleEl.textContent = `${media.title || 'Movie'} (Official Trailer)`;
        modal.classList.remove('hidden');

        // Reset iframe source first
        iframe.src = '';

        // Query Cinemeta meta endpoint for authentic official YouTube trailer ID
        let ytId = null;
        try {
            const mediaType = media.type || 'movie';
            const metaRes = await fetch(`https://v3-cinemeta.strem.io/meta/${mediaType}/${media.id}.json`);
            if (metaRes.ok) {
                const metaData = await metaRes.json();
                const meta = metaData && metaData.meta;
                if (meta) {
                    if (meta.trailerStreams && meta.trailerStreams.length > 0 && meta.trailerStreams[0].ytId) {
                        ytId = meta.trailerStreams[0].ytId;
                    } else if (meta.trailers && meta.trailers.length > 0 && meta.trailers[0].source) {
                        ytId = meta.trailers[0].source;
                    }
                }
            }
        } catch (e) {
            console.warn('Trailer extraction error:', e);
        }

        if (ytId) {
            iframe.src = `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1`;
        } else {
            // High reliability YouTube search embed fallback
            const searchQuery = encodeURIComponent(`${media.title} ${media.year || ''} official trailer`);
            iframe.src = `https://www.youtube-nocookie.com/embed?listType=search&list=${searchQuery}&autoplay=1`;
        }
    }

    closeTrailerModal() {
        const modal = document.getElementById('trailer-modal');
        const iframe = document.getElementById('trailer-iframe');
        if (modal) modal.classList.add('hidden');
        if (iframe) iframe.src = ''; // Immediately stop video and sound
    }

    setupTrailerModal() {
        const closeBtn = document.getElementById('trailer-close-btn');
        const modal = document.getElementById('trailer-modal');
        if (closeBtn) {
            closeBtn.onclick = () => this.closeTrailerModal();
        }
        if (modal) {
            modal.onclick = (e) => {
                if (e.target === modal) this.closeTrailerModal();
            };
        }
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
                this.closeTrailerModal();
            }
        });
    }

    renderRecommendedInModal(media) {
        const grid = document.getElementById('dialog-recommended-grid');
        if (!grid) return;
        grid.innerHTML = '';

        // Extract clean genre keywords
        const targetGenres = (media.genres || '')
            .toLowerCase()
            .split(/[,•/]/)
            .map(g => g.trim())
            .filter(Boolean);
        const targetType = media.type || 'movie';

        // Score all candidates by exact genre overlap, type match, and rating
        const scoredCandidates = (this.allTitles || [])
            .filter(item => item && item.id && item.id !== media.id)
            .map(item => {
                const itemGenres = (item.genres || '').toLowerCase();
                let matchScore = 0;
                
                targetGenres.forEach(g => {
                    if (g && itemGenres.includes(g)) {
                        matchScore += 3; // strong genre match
                    }
                });

                // Match type bonus (movie with movie, series with series)
                if (item.type === targetType) {
                    matchScore += 2;
                }

                // Add slight dynamic jitter (0 - 1.2) so recommendations feel fresh & varied
                const jitter = Math.random() * 1.2;
                return { item, totalScore: matchScore + jitter };
            })
            .filter(c => c.totalScore >= 2) // Must match at least 1 genre or type
            .sort((a, b) => b.totalScore - a.totalScore)
            .map(c => c.item);

        // Pick top 6 highest-match candidates
        let finalRecs = scoredCandidates.slice(0, 6);

        // If fewer than 6, backfill from remaining library with shuffle
        if (finalRecs.length < 6) {
            const usedIds = new Set([media.id, ...finalRecs.map(r => r.id)]);
            const remaining = shuffleArray(
                (this.allTitles || []).filter(i => i && i.id && !usedIds.has(i.id))
            );
            finalRecs = [...finalRecs, ...remaining].slice(0, 6);
        }

        finalRecs.forEach(item => {
            const card = document.createElement('div');
            card.className = 'recommended-card';
            card.style.cursor = 'pointer';
            const posterSrc = getBestPosterUrl(item);

            card.innerHTML = `
                <div class="rec-poster">
                    <img src="${posterSrc}" alt="${item.title || ''}" loading="lazy" referrerpolicy="no-referrer"
                         data-id="${item.id}" data-title="${encodeURIComponent(item.title || '')}" data-year="${item.year || ''}" onerror="window.handleImgError(this)">
                    <div class="rec-play-overlay">
                        <div class="poster-play-icon">
                            <svg viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4"/></svg>
                        </div>
                    </div>
                </div>
                <div class="rec-body">
                    <h5 class="rec-title">${item.title || 'Untitled'}</h5>
                    <div class="rec-meta">
                        <span class="match-score">${item.match || `${item.matchScore || 96}% Match`}</span>
                        <span class="age-badge">${item.age || '16+'}</span>
                        <span style="color:#a3a3a3">${item.year || ''}</span>
                    </div>
                    <p class="rec-desc">${item.overview || ''}</p>
                </div>
            `;

            // Clicking recommended movie in modal updates the modal to that movie!
            card.onclick = (e) => {
                if (e) e.stopPropagation();
                this.openInfoModal(item);
            };

            grid.appendChild(card);
        });
    }

    renderContinueWatching() {
        const rail = document.getElementById('continue-watching-rail');
        const row = document.getElementById('continue-watching-row');
        if (!rail || !row) return;

        const history = window.netflixPlayer ? window.netflixPlayer.getHistory() : [];
        if (history.length === 0) {
            row.classList.add('hidden');
            return;
        }

        row.classList.remove('hidden');
        rail.innerHTML = '';

        history.forEach(item => {
            const card = document.createElement('div');
            card.className = 'poster-card';
            card.tabIndex = 0;
            const sub = item.type === 'series' ? `S${item.season}:E${item.episode}` : 'Movie';
            const posterSrc = getBestPosterUrl(item);

            card.innerHTML = `
                <img src="${posterSrc}" alt="${item.title}" loading="lazy" referrerpolicy="no-referrer"
                     data-id="${item.id}" data-title="${encodeURIComponent(item.title)}" data-year="${item.year || ''}" onerror="window.handleImgError(this)">
                <div class="poster-overlay">
                    <div class="poster-play-icon">
                        <svg viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4"/></svg>
                    </div>
                    <h4 class="poster-title-text">${item.title}</h4>
                    <div class="poster-card-meta">
                        <span style="color:var(--netflix-red);font-weight:700;">Resume ${sub}</span>
                    </div>
                </div>
            `;

            card.onclick = () => {
                if (window.netflixPlayer) window.netflixPlayer.play(item);
            };

            rail.appendChild(card);
        });
    }

    setupRailArrows() {
        document.querySelectorAll('.spatial-section').forEach(section => {
            const rail = section.querySelector('.spatial-card-row');
            const prevBtn = section.querySelector('.rail-toggle-btn.prev');
            const nextBtn = section.querySelector('.rail-toggle-btn.next');

            if (rail && prevBtn) {
                prevBtn.onclick = (e) => {
                    e.stopPropagation();
                    rail.scrollBy({ left: -680, behavior: this.getScrollBehavior() });
                };
            }
            if (rail && nextBtn) {
                nextBtn.onclick = (e) => {
                    e.stopPropagation();
                    rail.scrollBy({ left: 680, behavior: this.getScrollBehavior() });
                };
            }
        });
    }

    setupTVRemoteNavigation() {
        window.addEventListener('keydown', (e) => {
            if (window.netflixPlayer?.isOpen()) return;

            // Ignore when typing inside search inputs
            const active = document.activeElement;
            if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT')) {
                return;
            }

            const infoModal = document.getElementById('info-modal');
            if (infoModal && !infoModal.classList.contains('hidden')) return;

            const trailerModal = document.getElementById('trailer-modal');
            if (trailerModal && !trailerModal.classList.contains('hidden')) return;

            const cardSelector = '.vision-mini-card, .vision-card-portrait';
            const isCard = active?.matches?.(cardSelector);
            const isNavTab = active?.classList?.contains('top-nav-tab');
            const isHeroBtn = active?.closest?.('.hero-card-buttons') || active?.id === 'hero-billboard';

            if (isNavTab) {
                if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    const nextTab = active.nextElementSibling;
                    if (nextTab && nextTab.classList.contains('top-nav-tab')) nextTab.focus();
                } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    const prevTab = active.previousElementSibling;
                    if (prevTab && prevTab.classList.contains('top-nav-tab')) prevTab.focus();
                } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    const heroPlay = document.getElementById('hero-play-button');
                    const heroSection = document.getElementById('section-hero');
                    if (heroPlay && heroSection && !heroSection.classList.contains('hidden')) {
                        heroPlay.focus();
                    } else {
                        const firstVisibleCard = document.querySelector(`.spatial-section:not(.hidden) ${cardSelector}`);
                        firstVisibleCard?.focus();
                    }
                } else if (e.key === 'Enter') {
                    e.preventDefault();
                    active.click();
                }
                return;
            }

            if (isHeroBtn && e.key === 'ArrowDown') {
                e.preventDefault();
                const firstRailCard = document.querySelector(`.spatial-section:not(#section-hero):not(.hidden) ${cardSelector}`);
                if (firstRailCard) {
                    firstRailCard.focus();
                    firstRailCard.scrollIntoView({ behavior: this.getScrollBehavior(), block: 'center', inline: 'nearest' });
                }
                return;
            }

            if (isHeroBtn && e.key === 'ArrowUp') {
                e.preventDefault();
                (document.querySelector('.top-nav-tab.active') || document.querySelector('.top-nav-tab'))?.focus();
                return;
            }

            if (!isCard) return;

            if (e.key === 'ArrowRight') {
                e.preventDefault();
                const next = active.nextElementSibling;
                if (next && next.matches(cardSelector)) {
                    next.focus();
                    next.scrollIntoView({ behavior: this.getScrollBehavior(), block: 'nearest', inline: 'center' });
                }
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                const prev = active.previousElementSibling;
                if (prev && prev.matches(cardSelector)) {
                    prev.focus();
                    prev.scrollIntoView({ behavior: this.getScrollBehavior(), block: 'nearest', inline: 'center' });
                }
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                const currentSection = active.closest('.spatial-section');
                let nextSection = currentSection?.nextElementSibling;
                while (nextSection && (!nextSection.classList.contains('spatial-section') || nextSection.classList.contains('hidden'))) {
                    nextSection = nextSection.nextElementSibling;
                }
                const firstCardInNext = nextSection?.querySelector(cardSelector);
                if (firstCardInNext) {
                    firstCardInNext.focus();
                    firstCardInNext.scrollIntoView({ behavior: this.getScrollBehavior(), block: 'center', inline: 'nearest' });
                }
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                const currentSection = active.closest('.spatial-section');
                let prevSection = currentSection?.previousElementSibling;
                while (prevSection && (!prevSection.classList.contains('spatial-section') || prevSection.classList.contains('hidden'))) {
                    prevSection = prevSection.previousElementSibling;
                }
                if (prevSection && prevSection.id === 'section-hero') {
                    const playBtn = document.getElementById('hero-play-button');
                    playBtn?.focus();
                    prevSection.scrollIntoView({ behavior: this.getScrollBehavior(), block: 'start' });
                } else if (prevSection) {
                    const firstCardInPrev = prevSection.querySelector(cardSelector);
                    if (firstCardInPrev) {
                        firstCardInPrev.focus();
                        firstCardInPrev.scrollIntoView({ behavior: this.getScrollBehavior(), block: 'center', inline: 'nearest' });
                    }
                } else {
                    (document.querySelector('.top-nav-tab.active') || document.querySelector('.top-nav-tab'))?.focus();
                }
            }
        });
    }

    filterByCountry(country) {
        const topHeader = document.getElementById('vision-top-header');
        if (topHeader) topHeader.classList.remove('hidden');

        document.querySelectorAll('.glass-pill').forEach(p => {
            p.classList.toggle('active', p.dataset.country === country);
        });

        this.currentCountry = country;
        this.currentGenre = 'all';
        this.currentYear = 'all';
        this.displayedCount = 30;
        this.applyFilterAndSort();

        if (country === 'Malaysia') {
            this.fetchMalaysiaCatalog();
        }
    }

    filterByGenre(genre) {
        const topHeader = document.getElementById('vision-top-header');
        if (topHeader) topHeader.classList.remove('hidden');

        document.querySelectorAll('.glass-pill').forEach(p => {
            p.classList.toggle('active', p.dataset.genre === genre);
        });

        this.currentGenre = genre;
        this.currentCountry = 'all';
        this.currentYear = 'all';
        this.displayedCount = 30;
        this.applyFilterAndSort();

        if (genre && genre !== 'all') {
            this.fetchGenreCatalog(genre);
        }
    }

    navigateToView(view) {
        this.activeView = view;
        document.querySelectorAll('.nav-pill, .menu-item, .bottom-nav-item, .top-nav-tab').forEach(m => {
            m.classList.toggle('active', m.getAttribute('data-view') === view);
        });

        const filteredSection = document.getElementById('filtered-view-section');
        const atozBar = document.getElementById('atoz-bar');
        const topHeader = document.getElementById('vision-top-header');

        if (view !== 'atoz' && atozBar) {
            atozBar.classList.add('hidden');
        }

        if (view === 'atoz') {
            if (topHeader) topHeader.classList.add('hidden');
            this.browseAtoZ('all');
        } else if (view === 'movies') {
            if (topHeader) topHeader.classList.remove('hidden');
            this.currentGenre = 'all';
            this.currentCountry = 'all';
            this.filterByType('movie');
        } else if (view === 'series') {
            if (topHeader) topHeader.classList.remove('hidden');
            this.currentGenre = 'all';
            this.currentCountry = 'all';
            this.filterByType('series');
        } else if (view === 'malaysia') {
            this.filterByCountry('Malaysia');
        } else if (view === 'recent') {
            if (topHeader) topHeader.classList.add('hidden');
            this.filterRecentlyAdded();
        } else if (view === 'trending') {
            if (topHeader) topHeader.classList.add('hidden');
            if (filteredSection) filteredSection.classList.add('hidden');
            document.querySelectorAll('.spatial-section:not(#filtered-view-section)').forEach(sec => sec.classList.remove('hidden'));
            document.getElementById('section-new-popular')?.scrollIntoView({ behavior: this.getScrollBehavior() });
        } else if (view === 'languages') {
            if (topHeader) topHeader.classList.remove('hidden');
            if (filteredSection) filteredSection.classList.add('hidden');
            document.querySelectorAll('.spatial-section:not(#filtered-view-section)').forEach(sec => sec.classList.remove('hidden'));
            document.getElementById('country-pill-track')?.scrollIntoView({ behavior: this.getScrollBehavior() });
        } else if (view === 'watchlist' || view === 'watchlater') {
            if (topHeader) topHeader.classList.add('hidden');
            this.openWatchlistModal();
        } else {
            this.currentGenre = 'all';
            this.currentCountry = 'all';
            this.currentYear = 'all';
            if (topHeader) topHeader.classList.add('hidden');
            if (filteredSection) filteredSection.classList.add('hidden');
            const regularSections = document.querySelectorAll('.spatial-section:not(#filtered-view-section)');
            regularSections.forEach(sec => sec.classList.remove('hidden'));
            const mainContainer = document.getElementById('vision-main-content');
            if (mainContainer) mainContainer.scrollTo({ top: 0, behavior: this.getScrollBehavior() });
            window.scrollTo({ top: 0, behavior: this.getScrollBehavior() });
        }

        if (typeof this.closeMobileDrawer === 'function') {
            this.closeMobileDrawer();
        }
    }

    setupTopNavbar() {
        // 1. Profile Dropdown Toggle
        const profileTrigger = document.getElementById('nav-profile-trigger');
        const profileDropdown = document.getElementById('nav-profile-dropdown');
        const closeProfileDropdown = () => {
            profileTrigger?.classList.remove('open');
            profileDropdown?.classList.add('hidden');
        };

        if (profileTrigger && profileDropdown) {
            profileTrigger.onclick = (e) => {
                e.stopPropagation();
                profileTrigger.classList.toggle('open');
                profileDropdown.classList.toggle('hidden');
            };

            document.addEventListener('click', (e) => {
                if (!profileTrigger.contains(e.target)) {
                    closeProfileDropdown();
                }
            });
        }

        const menuWatchlist = document.getElementById('menu-item-watchlist');
        if (menuWatchlist) {
            menuWatchlist.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                closeProfileDropdown();
                this.navigateToView('watchlist');
            };
        }

        const menuMalaysia = document.getElementById('menu-item-malaysia');
        if (menuMalaysia) {
            menuMalaysia.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                closeProfileDropdown();
                this.navigateToView('malaysia');
            };
        }

        const menuAtoz = document.getElementById('menu-item-atoz');
        if (menuAtoz) {
            menuAtoz.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                closeProfileDropdown();
                this.navigateToView('atoz');
            };
        }

        const menuSurprise = document.getElementById('menu-item-surprise');
        if (menuSurprise) {
            menuSurprise.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                closeProfileDropdown();
                this.openRandomSurprise();
            };
        }

        const menuRefresh = document.getElementById('menu-item-refresh');
        if (menuRefresh) {
            menuRefresh.onclick = async (e) => {
                e.preventDefault();
                e.stopPropagation();
                closeProfileDropdown();
                this.showToast('🔄 Mengemas kini katalog filem terkini...');
                await this.fetchLiveCinemetaCatalogs();
                this.showToast('✓ Katalog terkini berjaya dimuatkan');
            };
        }

        const menuLiteMode = document.getElementById('menu-item-litemode');
        if (menuLiteMode) {
            menuLiteMode.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                closeProfileDropdown();
                this.toggleLiteMode();
            };
        }

        // Quick right-side navbar buttons (Lite Mode & Random Surprise)
        const liteBtn = document.getElementById('lite-mode-toggle-btn');
        if (liteBtn) {
            liteBtn.onclick = (e) => {
                e.preventDefault();
                this.toggleLiteMode();
            };
        }

        const surpriseBtn = document.getElementById('nav-surprise-btn');
        if (surpriseBtn) {
            surpriseBtn.onclick = (e) => {
                e.preventDefault();
                this.openRandomSurprise();
            };
        }

        const navFullscreenBtn = document.getElementById('nav-fullscreen-btn');
        if (navFullscreenBtn) {
            navFullscreenBtn.onclick = (e) => {
                e.preventDefault();
                if (window.devflixFullscreen) {
                    window.devflixFullscreen.toggle(document.documentElement);
                }
            };
        }

        // 2. Center Pill Tabs (Home, Movies, Series, Malaysia, A-Z, My List)
        document.querySelectorAll('.top-nav-tab').forEach(tab => {
            tab.onclick = (e) => {
                e.preventDefault();
                const view = tab.getAttribute('data-view');
                if (view) this.navigateToView(view);
            };
        });

        // 3. Search Trigger & Sync
        const searchBtn = document.getElementById('nav-search-btn');
        const topSearchInput = document.getElementById('top-search-input');
        const topSearchClose = document.getElementById('top-search-close');
        const sidebarSearchInput = document.getElementById('quick-search-input');

        if (searchBtn && topSearchInput) {
            searchBtn.onclick = (e) => {
                e.stopPropagation();
                topSearchInput.classList.toggle('hidden');
                topSearchClose?.classList.toggle('hidden');
                if (!topSearchInput.classList.contains('hidden')) {
                    topSearchInput.focus();
                }
            };
        }

        if (topSearchClose && topSearchInput) {
            topSearchClose.onclick = () => {
                topSearchInput.value = '';
                topSearchInput.classList.add('hidden');
                topSearchClose.classList.add('hidden');
                if (sidebarSearchInput) {
                    sidebarSearchInput.value = '';
                    sidebarSearchInput.dispatchEvent(new Event('input'));
                }
            };
        }

        if (topSearchInput && sidebarSearchInput) {
            topSearchInput.oninput = () => {
                sidebarSearchInput.value = topSearchInput.value;
                sidebarSearchInput.dispatchEvent(new Event('input'));
            };
        }
    }

    setupSidebarNavigation() {
        document.querySelectorAll('.nav-pill, .menu-item[data-view]').forEach(item => {
            item.onclick = (e) => {
                e.preventDefault();
                const view = item.getAttribute('data-view');
                if (view) this.navigateToView(view);
            };
        });
    }

    setupMobileNavigation() {
        const sidebar = document.getElementById('vision-sidebar');
        const backdrop = document.getElementById('mobile-drawer-backdrop');
        const menuBtn = document.getElementById('mobile-menu-btn');
        const closeBtn = document.getElementById('sidebar-mobile-close');
        const mobileSearchBtn = document.getElementById('mobile-search-btn');
        const searchInput = document.getElementById('quick-search-input');

        const openDrawer = () => {
            if (sidebar) sidebar.classList.add('mobile-open');
            if (backdrop) backdrop.classList.add('active');
            document.body.style.overflow = 'hidden';
        };

        const closeDrawer = () => {
            if (sidebar) sidebar.classList.remove('mobile-open');
            if (backdrop) backdrop.classList.remove('active');
            document.body.style.overflow = '';
        };

        this.closeMobileDrawer = closeDrawer;

        if (menuBtn) {
            menuBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (sidebar && sidebar.classList.contains('mobile-open')) {
                    closeDrawer();
                } else {
                    openDrawer();
                }
            });
        }

        if (closeBtn) {
            closeBtn.addEventListener('click', closeDrawer);
        }

        if (backdrop) {
            backdrop.addEventListener('click', closeDrawer);
        }

        if (mobileSearchBtn) {
            mobileSearchBtn.addEventListener('click', () => {
                openDrawer();
                if (searchInput) {
                    setTimeout(() => {
                        searchInput.focus();
                        searchInput.select();
                    }, 180);
                }
            });
        }

        document.querySelectorAll('#mobile-bottom-nav .bottom-nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const view = item.getAttribute('data-view');
                if (view) this.navigateToView(view);
            });
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && sidebar && sidebar.classList.contains('mobile-open')) {
                closeDrawer();
            }
        });
    }

    setupSearch() {
        const sidebarInput = document.getElementById('quick-search-input');
        if (sidebarInput) {
            let debounceTimer = null;

            const performSearch = async () => {
                const q = sidebarInput.value.trim().toLowerCase();
                const filteredSection = document.getElementById('filtered-view-section');
                const filteredGrid = document.getElementById('filtered-grid');
                const filteredTitle = document.getElementById('filtered-view-title');
                const filteredCount = document.getElementById('filtered-count');
                const loadMoreBtn = document.getElementById('load-more-btn');
                const regularSections = document.querySelectorAll('.spatial-section:not(#filtered-view-section)');

                if (!q) {
                    if (filteredSection) filteredSection.classList.add('hidden');
                    regularSections.forEach(sec => sec.classList.remove('hidden'));
                    return;
                }

                // Hide standard billboard and carousels when searching
                regularSections.forEach(sec => sec.classList.add('hidden'));
                if (filteredSection) filteredSection.classList.remove('hidden');

                // Instant match against in-memory catalog
                const localMatches = this.allTitles.filter(t => 
                    (t.title && t.title.toLowerCase().includes(q)) ||
                    (t.genres && t.genres.toLowerCase().includes(q)) ||
                    (t.overview && t.overview.toLowerCase().includes(q)) ||
                    (t.year && t.year.toString().includes(q))
                );

                const renderResults = (items, isSearchingLive = false) => {
                    if (filteredTitle) filteredTitle.textContent = `🔍 Search results for "${q}"`;
                    if (filteredCount) {
                        filteredCount.textContent = isSearchingLive 
                            ? `Searching global database...` 
                            : `(${items.length} titles found)`;
                    }
                    if (loadMoreBtn) loadMoreBtn.style.display = 'none';

                    if (filteredGrid) {
                        filteredGrid.innerHTML = '';
                        if (items.length === 0) {
                            if (isSearchingLive) {
                                // Show modern pulsing skeleton loader instead of premature 'not found'
                                filteredGrid.innerHTML = `
                                    <div style="grid-column: 1/-1; display:flex; align-items:center; gap:0.85rem; color: rgba(255,255,255,0.7); font-size: 1.05rem; padding: 2.5rem 0;">
                                        <div style="width: 22px; height: 22px; border: 2.5px solid rgba(255,255,255,0.2); border-top-color: var(--netflix-red); border-radius: 50%; animation: spin 0.8s linear infinite;"></div>
                                        <span>Searching global cinema database for "${q}"...</span>
                                    </div>
                                    <style>@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }</style>
                                `;
                            } else {
                                filteredGrid.innerHTML = `<p style="grid-column: 1/-1; color: var(--text-muted); font-size: 1.05rem; padding: 2.5rem 0;">No titles found for "${q}". Try checking the spelling or search another title.</p>`;
                            }
                            return;
                        }

                        items.forEach(item => {
                            const card = document.createElement('div');
                            card.className = 'vision-mini-card';
                            card.tabIndex = 0;
                            card.style.flex = 'unset';
                            card.style.width = '100%';
                            card.style.minWidth = '0';
                            card.style.height = '270px';
                            const posterSrc = getBestPosterUrl(item);
                            const typeLabel = item.type === 'series' ? 'SERIES' : 'FILM';

                            card.innerHTML = `
                                <img class="mini-poster" src="${posterSrc}" alt="${item.title}" loading="lazy" referrerpolicy="no-referrer"
                                     data-id="${item.id}" data-title="${encodeURIComponent(item.title)}" data-year="${item.year || ''}" onerror="window.handleImgError(this)">
                                <div class="mini-card-gradient"></div>
                                <div class="mini-card-info">
                                    <span class="tag">${typeLabel}</span>
                                    <h4 class="title">${item.title}</h4>
                                    <span class="genre">${item.match || '97% Match'} • ${item.year}</span>
                                </div>
                            `;

                            this.attachCardInteractions(card, item);
                            filteredGrid.appendChild(card);
                        });
                    }
                };

                // Render local matches or modern searching spinner immediately (NO PREMATURE 'NOT FOUND')
                renderResults(localMatches, localMatches.length === 0);
                filteredSection.scrollIntoView({ behavior: this.getScrollBehavior(), block: 'start' });

                // Direct Client-Side Multi-Catalog Search (100% Standalone - No PHP Required!)
                try {
                    // Query both Movie and Series catalogs directly from public CDN APIs
                    const searchPromises = [
                        fetch(`https://v3-cinemeta.strem.io/catalog/movie/top/search=${encodeURIComponent(q)}.json`),
                        fetch(`https://v3-cinemeta.strem.io/catalog/series/top/search=${encodeURIComponent(q)}.json`)
                    ];

                    const responses = await Promise.allSettled(searchPromises);
                    let crawledMetas = [];

                    for (const resp of responses) {
                        if (resp.status === 'fulfilled' && resp.value && resp.value.ok) {
                            try {
                                const data = await resp.value.json();
                                if (data && data.metas && Array.isArray(data.metas)) {
                                    crawledMetas.push(...data.metas);
                                }
                            } catch (err) {}
                        }
                    }

                    if (crawledMetas.length > 0) {
                        const remoteMatches = crawledMetas.map(m => ({
                            id: m.id,
                            title: m.name,
                            type: m.type || 'movie',
                            year: String(m.year || m.releaseInfo || '2024'),
                            country: m.country || 'USA',
                            matchScore: Math.floor(92 + Math.random() * 7),
                            match: `${Math.floor(93 + Math.random() * 6)}% Match`,
                            duration: m.runtime || (m.type === 'series' ? 'TV Series' : '2h'),
                            age: '16+',
                            genres: Array.isArray(m.genres) ? m.genres.join(', ') : (m.genres || 'Drama, Action'),
                            poster: m.poster || `https://images.metahub.space/poster/medium/${m.id}/img`,
                            background: m.background || `https://images.metahub.space/background/medium/${m.id}/img`,
                            overview: m.description || `Watch ${m.name} now with ultra-fast multi-server streaming.`
                        }));

                        // If user hasn't typed something else meanwhile
                        if (sidebarInput.value.trim().toLowerCase() === q) {
                            const combined = this.deduplicateTitles([...localMatches, ...remoteMatches]);
                            this.allTitles = this.deduplicateTitles([...this.allTitles, ...remoteMatches]);
                            renderResults(combined, false);
                        }
                    } else if (localMatches.length === 0 && sidebarInput.value.trim().toLowerCase() === q) {
                        // Truly no results after crawler finished
                        renderResults([], false);
                    }
                } catch (e) {
                    if (localMatches.length === 0 && sidebarInput.value.trim().toLowerCase() === q) {
                        renderResults([], false);
                    }
                }
            };

            sidebarInput.oninput = () => {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(performSearch, 250);
            };

            sidebarInput.onkeydown = (e) => {
                if (e.key === 'Enter') {
                    clearTimeout(debounceTimer);
                    performSearch();
                    if (window.innerWidth <= 768 && typeof this.closeMobileDrawer === 'function') {
                        this.closeMobileDrawer();
                    }
                } else if (e.key === 'Escape') {
                    sidebarInput.value = '';
                    performSearch();
                }
            };
        }
    }

    filterByType(type) {
        const filteredSection = document.getElementById('filtered-view-section');
        const filteredGrid = document.getElementById('filtered-grid');
        const filteredTitle = document.getElementById('filtered-view-title');
        const filteredCount = document.getElementById('filtered-count');
        const regularSections = document.querySelectorAll('.spatial-section:not(#filtered-view-section)');

        regularSections.forEach(sec => sec.classList.add('hidden'));
        if (filteredSection) filteredSection.classList.remove('hidden');

        const matches = this.allTitles.filter(item => item.type === type);
        if (filteredTitle) filteredTitle.textContent = type === 'movie' ? '🎬 Feature Movies' : '📺 TV Shows & Binge Series';
        if (filteredCount) filteredCount.textContent = `Showing ${matches.length} titles`;

        if (filteredGrid) {
            filteredGrid.innerHTML = '';
            matches.forEach(item => {
                const card = document.createElement('div');
                card.className = 'vision-mini-card';
                card.tabIndex = 0;
                card.style.flex = 'unset';
                card.style.width = '100%';
                card.style.minWidth = '0';
                card.style.height = '270px';
                const posterSrc = getBestPosterUrl(item);
                const typeLabel = item.type === 'series' ? 'SERIES' : 'FILM';

                card.innerHTML = `
                    <img class="mini-poster" src="${posterSrc}" alt="${item.title}" loading="lazy" referrerpolicy="no-referrer"
                         data-id="${item.id}" data-title="${encodeURIComponent(item.title)}" data-year="${item.year || ''}" onerror="window.handleImgError(this)">
                    <div class="mini-card-gradient"></div>
                    <div class="mini-card-info">
                        <span class="tag">${typeLabel}</span>
                        <h4 class="title">${item.title}</h4>
                        <span class="genre">${item.match || '97% Match'} • ${item.year}</span>
                    </div>
                `;

                this.attachCardInteractions(card, item);
                filteredGrid.appendChild(card);
            });
        }
        filteredSection.scrollIntoView({ behavior: this.getScrollBehavior(), block: 'start' });
    }

    filterRecentlyAdded() {
        const filteredSection = document.getElementById('filtered-view-section');
        const filteredGrid = document.getElementById('filtered-grid');
        const filteredTitle = document.getElementById('filtered-view-title');
        const filteredCount = document.getElementById('filtered-count');
        const loadMoreBtn = document.getElementById('load-more-btn');
        const regularSections = document.querySelectorAll('.spatial-section:not(#filtered-view-section)');

        regularSections.forEach(sec => sec.classList.add('hidden'));
        if (filteredSection) filteredSection.classList.remove('hidden');

        // Curated & sorted by latest years (2024, 2023)
        const recentTitles = [...this.allTitles].sort((a, b) => {
            const yearA = parseInt(a.year || '2000', 10);
            const yearB = parseInt(b.year || '2000', 10);
            if (yearB !== yearA) return yearB - yearA;
            return (b.matchScore || 90) - (a.matchScore || 90);
        });

        if (filteredTitle) filteredTitle.textContent = '✨ Recently Added • Latest 2024 - 2025 Blockbusters';
        if (filteredCount) filteredCount.textContent = `Showing ${Math.min(30, recentTitles.length)} of ${recentTitles.length} latest releases`;

        if (loadMoreBtn) loadMoreBtn.style.display = recentTitles.length > 30 ? 'inline-flex' : 'none';

        if (filteredGrid) {
            filteredGrid.innerHTML = '';
            recentTitles.slice(0, 30).forEach(item => {
                const card = document.createElement('div');
                card.className = 'vision-mini-card';
                card.tabIndex = 0;
                card.style.flex = 'unset';
                card.style.width = '100%';
                card.style.minWidth = '0';
                card.style.height = '270px';
                const posterSrc = getBestPosterUrl(item);
                const typeLabel = item.type === 'series' ? 'SERIES' : 'NEW RELEASE';

                card.innerHTML = `
                    <img class="mini-poster" src="${posterSrc}" alt="${item.title}" loading="lazy" referrerpolicy="no-referrer"
                         data-id="${item.id}" data-title="${encodeURIComponent(item.title)}" data-year="${item.year || ''}" onerror="window.handleImgError(this)">
                    <div class="mini-card-gradient"></div>
                    <div class="mini-card-info">
                        <span class="tag" style="color:var(--accent-green);font-weight:800;">${typeLabel}</span>
                        <h4 class="title">${item.title}</h4>
                        <span class="genre">${item.year} • ${item.match || '98% Match'}</span>
                    </div>
                `;

                this.attachCardInteractions(card, item);
                filteredGrid.appendChild(card);
            });
        }

        filteredSection.scrollIntoView({ behavior: this.getScrollBehavior(), block: 'start' });
    }

    setupInfoModal() {
        const closeBtn = document.getElementById('dialog-close-btn');
        const modal = document.getElementById('info-modal');
        if (closeBtn && modal) {
            closeBtn.onclick = () => modal.classList.add('hidden');
        }
        if (modal) {
            modal.onclick = (e) => {
                if (e.target === modal) modal.classList.add('hidden');
            };
        }
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
                modal.classList.add('hidden');
            }
        });
    }

    toggleWatchlist(media) {
        if (!media || !media.id) return;
        try {
            let list = JSON.parse(localStorage.getItem(this.watchlistKey) || '[]');
            const idx = list.findIndex(m => m && m.id === media.id);
            const text = document.getElementById('dialog-watchlist-text');
            if (idx >= 0) {
                list.splice(idx, 1);
                if (text) text.textContent = '+ My List';
                this.showToast(`Dibuang dari My List: ${media.title}`);
            } else {
                list.unshift(media);
                if (text) text.textContent = '✓ In My List';
                this.showToast(`✓ Ditambah ke My List: ${media.title}`);
            }
            localStorage.setItem(this.watchlistKey, JSON.stringify(list));

            // Refresh My List view immediately if currently open
            if (this.activeView === 'watchlist' || this.activeView === 'watchlater') {
                this.openWatchlistModal();
            }
        } catch (e) {}
    }

    openWatchlistModal() {
        try {
            const list = JSON.parse(localStorage.getItem(this.watchlistKey) || '[]');
            const filteredSection = document.getElementById('filtered-view-section');
            const filteredGrid = document.getElementById('filtered-grid');
            const filteredTitle = document.getElementById('filtered-view-title');
            const filteredCount = document.getElementById('filtered-count');
            const loadMoreBtn = document.getElementById('load-more-btn');
            const regularSections = document.querySelectorAll('.spatial-section:not(#filtered-view-section)');

            regularSections.forEach(sec => sec.classList.add('hidden'));
            if (filteredSection) filteredSection.classList.remove('hidden');
            if (loadMoreBtn) loadMoreBtn.style.display = 'none';

            if (filteredTitle) filteredTitle.textContent = '📑 My List & Watchlist';
            if (filteredCount) filteredCount.textContent = `${list.length} saved title${list.length === 1 ? '' : 's'}`;

            if (filteredGrid) {
                filteredGrid.innerHTML = '';
                if (list.length === 0) {
                    filteredGrid.innerHTML = `
                        <div style="grid-column: 1/-1; text-align: center; padding: 3.5rem 1rem; color: var(--text-muted);">
                            <p style="font-size: 1.15rem; font-weight: 700; color: #ffffff;">Senarai My List anda masih kosong</p>
                            <p style="font-size: 0.9rem; margin-top: 0.5rem;">Klik mana-mana filem atau drama dan tekan butang <b>+ My List</b> untuk simpan di sini.</p>
                        </div>
                    `;
                } else {
                    list.forEach(item => {
                        if (!item) return;
                        const card = document.createElement('div');
                        card.className = 'vision-mini-card';
                        card.tabIndex = 0;
                        card.style.flex = 'unset';
                        card.style.width = '100%';
                        card.style.minWidth = '0';
                        card.style.height = '270px';
                        const posterSrc = getBestPosterUrl(item);
                        const typeLabel = item.type === 'series' ? 'SERIES' : 'FILM';

                        card.innerHTML = `
                            <button class="watchlist-remove-badge" title="Remove from My List" aria-label="Remove from My List">&times;</button>
                            <img class="mini-poster" src="${posterSrc}" alt="${item.title}" loading="lazy" decoding="async" referrerpolicy="no-referrer"
                                 data-id="${item.id}" data-title="${encodeURIComponent(item.title)}" data-year="${item.year || ''}" onerror="window.handleImgError(this)">
                            <div class="mini-card-gradient"></div>
                            <div class="mini-card-info">
                                <span class="tag">${typeLabel}</span>
                                <h4 class="title">${item.title}</h4>
                                <span class="genre">${item.match || '98% Match'} • ${item.year || ''}</span>
                            </div>
                        `;

                        const removeBtn = card.querySelector('.watchlist-remove-badge');
                        if (removeBtn) {
                            removeBtn.onclick = (e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                this.toggleWatchlist(item);
                            };
                        }

                        this.attachCardInteractions(card, item);
                        filteredGrid.appendChild(card);
                    });
                }
            }

            filteredSection?.scrollIntoView({ behavior: this.getScrollBehavior(), block: 'start' });
        } catch (e) {}
    }
}

// Instantiate DevFlix App
document.addEventListener('DOMContentLoaded', () => {
    window.netflixApp = new NetflixApp();
});
