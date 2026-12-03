/**
 * Organized Territory Hierarchy:
 * State / UT -> District -> Local Blocks / Talukas / Tehsils
 */
export const TERRITORY_DATA = {
  'Andhra Pradesh': {
    'Visakhapatnam': ['Anakapalle', 'Bheemunipatnam', 'Gajuwaka', 'Pendurthi', 'Visakhapatnam Rural'],
    'Vijayawada (NTR)': ['Ibrahimpatnam', 'Mylavaram', 'Nandigama', 'Tiruvuru', 'Vijayawada Rural'],
    'Guntur': ['Mangalagiri', 'Ponnur', 'Prathipadu', 'Tadikonda', 'Tenali'],
    'Tirupati': ['Chandragiri', 'Gudur', 'Srikalahasti', 'Sullurpeta', 'Tirupati Rural'],
  },
  'Arunachal Pradesh': {
    'Itanagar Capital Complex': ['Banderdewa', 'Itanagar', 'Naharlagun'],
    'Tawang': ['Jang', 'Lumla', 'Tawang'],
    'East Siang': ['Mebo', 'Pasighat', 'Ruksin'],
  },
  'Assam': {
    'Kamrup Metropolitan': ['Chandrapur', 'Dispur', 'Dimoria', 'Sonapur'],
    'Dibrugarh': ['Barbaruah', 'Chabua', 'Joypur', 'Lahoal', 'Tengakhat'],
    'Jorhat': ['Baghmora', 'Jorhat Central', 'Jorhat East', 'Titabor'],
    'Silchar (Cachar)': ['Banskandi', 'Katigorah', 'Lakhipur', 'Sonai', 'Udharbond'],
  },
  'Bihar': {
    'Patna': ['Bihta', 'Danapur', 'Fatuha', 'Masaurhi', 'Patna Sadar', 'Phulwari Sharif'],
    'Gaya': ['Belaganj', 'Bodh Gaya', 'Gaya Town', 'Sherghati', 'Tekari'],
    'Muzaffarpur': ['Bochaha', 'Kanti', 'Kurhani', 'Motipur', 'Musahri'],
    'Bhagalpur': ['Kahalgaon', 'Nathnagar', 'Sabour', 'Sultanganj'],
    'Darbhanga': ['Bahadurpur', 'Benipur', 'Darbhanga Sadar', 'Keoti'],
  },
  'Chhattisgarh': {
    'Raipur': ['Abhanpur', 'Arang', 'Dharsiwa', 'Tilda'],
    'Bilaspur': ['Bilha', 'Kota', 'Masturi', 'Takhatpur'],
    'Durg': ['Dhamdha', 'Durg', 'Patan'],
    'Korba': ['Katghora', 'Korba', 'Pali', 'Podi Uproda'],
  },
  'Goa': {
    'North Goa': ['Bardez', 'Bicholim', 'Pernem', 'Sattari', 'Tiswadi'],
    'South Goa': ['Canacona', 'Mormugao', 'Ponda', 'Quepem', 'Salcete', 'Sanguem'],
  },
  'Gujarat': {
    'Ahmedabad': ['Bavla', 'Daskroi', 'Dholka', 'Sanand', 'Viramgam'],
    'Surat': ['Bardoli', 'Choryasi', 'Kamrej', 'Mandvi', 'Olpad', 'Palsana'],
    'Vadodara': ['Dabhoi', 'Karjan', 'Padra', 'Savli', 'Vadodara Rural'],
    'Rajkot': ['Gondal', 'Jasdan', 'Jetpur', 'Lodhika', 'Rajkot Rural'],
  },
  'Haryana': {
    'Gurugram': ['Farrukhnagar', 'Gurugram', 'Pataudi', 'Sohna'],
    'Faridabad': ['Ballabgarh', 'Faridabad', 'Tigaon'],
    'Panipat': ['Bapoli', 'Israna', 'Madlauda', 'Panipat', 'Samalkha'],
    'Hisar': ['Adampur', 'Barwala', 'Hansi', 'Hisar I', 'Narnaund'],
  },
  'Himachal Pradesh': {
    'Shimla': ['Chopal', 'Mashobra', 'Rampur', 'Rohru', 'Theog'],
    'Kangra': ['Baijnath', 'Dharamshala', 'Kangra', 'Nurpur', 'Palampur'],
    'Mandi': ['Balh', 'Chachyot', 'Karsog', 'Mandi Sadar', 'Sundernagar'],
  },
  'Jharkhand': {
    'Ranchi': ['Angara', 'Bundu', 'Kanke', 'Namkum', 'Ormanjhi', 'Ratu'],
    'East Singhbhum': ['Baharagora', 'Chakulia', 'Ghatshila', 'Golmuri-cum-Jugsalai', 'Potka'],
    'Dhanbad': ['Baghmara', 'Baliapur', 'Dhanbad', 'Govindpur', 'Jharia', 'Nirsa'],
    'Bokaro': ['Bermo', 'Chandankiyari', 'Chas', 'Gomia', 'Petarwar'],
  },
  'Karnataka': {
    'Bengaluru Urban': ['Anekal', 'Bengaluru East', 'Bengaluru North', 'Bengaluru South', 'Yelahanka'],
    'Mysuru': ['Hunsur', 'K.R. Nagar', 'Mysuru', 'Nanjangud', 'T. Narasipura'],
    'Dakshina Kannada': ['Bantwal', 'Belthangady', 'Mangaluru', 'Puttur', 'Sullia'],
    'Belagavi': ['Athani', 'Bailhongal', 'Belagavi', 'Gokak', 'Chikkodi'],
  },
  'Kerala': {
    'Thiruvananthapuram': ['Chirayinkeezhu', 'Nedumangad', 'Neyyattinkara', 'Thiruvananthapuram', 'Varkala'],
    'Ernakulam': ['Aluva', 'Kanayannur', 'Kochi', 'Kothamangalam', 'Muvattupuzha', 'Paravur'],
    'Kozhikode': ['Koyilandy', 'Kozhikode', 'Thamarassery', 'Vatakara'],
    'Thrissur': ['Chalakudy', 'Chavakkad', 'Kodungallur', 'Mukundapuram', 'Thrissur'],
  },
  'Madhya Pradesh': {
    'Bhopal': ['Berasia', 'Huzur', 'Phanda'],
    'Indore': ['Depalpur', 'Dr. Ambedkar Nagar (Mhow)', 'Indore', 'Sanwer'],
    'Jabalpur': ['Jabalpur', 'Kundam', 'Patan', 'Shahpura', 'Sihora'],
    'Gwalior': ['Bhitarwar', 'Dabra', 'Ghatigaon', 'Morar'],
  },
  'Maharashtra': {
    'Mumbai Suburban': ['Andheri', 'Borivali', 'Kurla'],
    'Pune': ['Baramati', 'Haveli', 'Junnar', 'Khed', 'Maval', 'Mulshi', 'Shirur'],
    'Nagpur': ['Hingna', 'Kamptee', 'Katol', 'Nagpur Rural', 'Ramtek', 'Umred'],
    'Nashik': ['Dindori', 'Igatpuri', 'Malegaon', 'Nashik', 'Niphad', 'Sinnar'],
    'Thane': ['Ambarnath', 'Bhiwandi', 'Kalyan', 'Murbad', 'Shahapur', 'Thane'],
  },
  'Manipur': {
    'Imphal West': ['Lamphelpat', 'Lamsang', 'Patsoi', 'Wangoi'],
    'Imphal East': ['Heingang', 'Jiribam', 'Keirao Bitra', 'Porompat'],
    'Thoubal': ['Kakching', 'Lilong', 'Thoubal'],
  },
  'Meghalaya': {
    'East Khasi Hills': ['Mawphlang', 'Mawryngkneng', 'Mawsynram', 'Mylliem', 'Sohra'],
    'West Garo Hills': ['Dadenggre', 'Dalu', 'Rongram', 'Selsella', 'Tikrikilla'],
  },
  'Mizoram': {
    'Aizawl': ['Aibawk', 'Darlawn', 'Phullen', 'Thingsulthliah', 'Tlangnuam'],
    'Lunglei': ['Bunghmun', 'Hnahthial', 'Lunglei', 'Lungsen'],
  },
  'Nagaland': {
    'Kohima': ['Chiephobozou', 'Jakhama', 'Kohima', 'Sechu-Zubza', 'Tseminyu'],
    'Dimapur': ['Chumukedima', 'Dhansiripar', 'Kuhuboto', 'Medziphema', 'Niuland'],
  },
  'Odisha': {
    'Khordha': ['Balianta', 'Balipatna', 'Bhubaneswar', 'Jatni', 'Khordha', 'Tangi'],
    'Cuttack': ['Athagarh', 'Banki', 'Cuttack Sadar', 'Niali', 'Salipur', 'Tangi-Choudwar'],
    'Ganjam': ['Aska', 'Berhampur', 'Chhatrapur', 'Hinjilicut', 'Kabisuryanagar'],
    'Sundargarh': ['Bargaon', 'Bonai', 'Hemgir', 'Lathikata', 'Rajgangpur', 'Rourkela'],
  },
  'Punjab': {
    'Ludhiana': ['Dehlon', 'Jagraon', 'Khanna', 'Ludhiana I', 'Ludhiana II', 'Samrala'],
    'Amritsar': ['Ajnala', 'Attari', 'Baba Bakala', 'Chogawan', 'Majitha', 'Verka'],
    'Jalandhar': ['Adampur', 'Bhogpur', 'Jalandhar East', 'Jalandhar West', 'Nakodar', 'Phillaur'],
    'Patiala': ['Nabha', 'Patiala', 'Rajpura', 'Samana', 'Sanour'],
  },
  'Rajasthan': {
    'Jaipur': ['Amber', 'Bassi', 'Chaksu', 'Chomu', 'Jhotwara', 'Sanganer', 'Shahpura'],
    'Jodhpur': ['Balesar', 'Bilara', 'Luni', 'Mandore', 'Osian', 'Phalodi'],
    'Udaipur': ['Girwa', 'Gogunda', 'Kherwara', 'Mavli', 'Salumber', 'Vallabhnagar'],
    'Kota': ['Itawa', 'Khairabad', 'Ladpura', 'Sangod', 'Sultanpur'],
  },
  'Sikkim': {
    'Gangtok': ['Gangtok', 'Martam', 'Pakyong', 'Ranka'],
    'Namchi': ['Jorethang', 'Namchi', 'Ravongla', 'Yangang'],
  },
  'Tamil Nadu': {
    'Chennai': ['Ambattur', 'Egmore', 'Guindy', 'Mylapore', 'Perambur', 'Velachery'],
    'Coimbatore': ['Annur', 'Kinathukadavu', 'Madukkarai', 'Mettupalayam', 'Pollachi', 'Sulur'],
    'Madurai': ['Alanganallur', 'Melur', 'Thirumangalam', 'Thiruparankundram', 'Usilampatti'],
    'Tiruchirappalli': ['Lalgudi', 'Manapparai', 'Musiri', 'Srirangam', 'Thiruverumbur'],
  },
  'Telangana': {
    'Hyderabad': ['Amberpet', 'Ameerpet', 'Charminar', 'Khairatabad', 'Secunderabad'],
    'Rangareddy': ['Chevella', 'Ibrahimpatnam', 'Maheshwaram', 'Rajendranagar', 'Shamshabad'],
    'Warangal': ['Geesugonda', 'Narsampet', 'Parkal', 'Wardhannapet', 'Warangal'],
    'Karimnagar': ['Choppadandi', 'Huzurabad', 'Karimnagar', 'Manakondur'],
  },
  'Tripura': {
    'West Tripura': ['Dukli', 'Hezamara', 'Jirania', 'Mandai', 'Mohanpur'],
    'Gomati': ['Amarpur', 'Kakraban', 'Karbook', 'Matabari', 'Ompi'],
  },
  'Uttar Pradesh': {
    'Lucknow': ['Bakshi Ka Talab', 'Chinhat', 'Gosainganj', 'Kakori', 'Malihabad', 'Mohanlalganj', 'Sarojini Nagar'],
    'Varanasi': ['Arajiline', 'Baragaon', 'Chiraigaon', 'Cholapur', 'Harhua', 'Kashi Vidyapeeth', 'Pindra', 'Sevapuri'],
    'Gautam Buddha Nagar': ['Bisrakh', 'Dadri', 'Dankaur', 'Jewar'],
    'Kanpur Nagar': ['Bhitargaon', 'Bilhaur', 'Chaubepur', 'Ghatampur', 'Kalyanpur', 'Sarsaul'],
    'Prayagraj': ['Bahadurpur', 'Chaka', 'Handia', 'Karchhana', 'Phulpur', 'Soraon'],
  },
  'Uttarakhand': {
    'Dehradun': ['Chakrata', 'Doiwala', 'Kalsi', 'Raipur', 'Sahaspur', 'Vikasnagar'],
    'Haridwar': ['Bahadrabad', 'Bhagwanpur', 'Laksar', 'Narsan', 'Roorkee'],
    'Nainital': ['Betalghat', 'Bhimtal', 'Haldwani', 'Kotabagh', 'Ramnagar'],
  },
  'West Bengal': {
    'Kolkata': ['Alipore', 'Ballygunge', 'Behala', 'Jadavpur', 'Tollygunge'],
    'North 24 Parganas': ['Barasat I', 'Barrackpore I', 'Basirhat I', 'Bongaon', 'Habra I', 'Rajarhat'],
    'Howrah': ['Amta I', 'Bagnan I', 'Bally-Jagacha', 'Domjur', 'Sankrail', 'Uluberia I'],
    'Darjeeling': ['Darjeeling Pulbazar', 'Kurseong', 'Matigara', 'Mirik', 'Naxalbari', 'Phansidewa'],
  },
  'Andaman and Nicobar Islands': {
    'South Andaman': ['Ferrargunj', 'Little Andaman', 'Port Blair'],
    'North and Middle Andaman': ['Diglipur', 'Mayabunder', 'Rangat'],
  },
  'Chandigarh': {
    'Chandigarh': ['Chandigarh Central', 'Manimajra', 'Sector 17-43'],
  },
  'Dadra and Nagar Haveli and Daman and Diu': {
    'Dadra and Nagar Haveli': ['Khanvel', 'Silvassa'],
    'Daman': ['Daman'],
    'Diu': ['Diu'],
  },
  'Delhi': {
    'New Delhi': ['Chanakyapuri', 'Delhi Cantt', 'Vasant Vihar'],
    'Central Delhi': ['Civil Lines', 'Karol Bagh', 'Kotwali'],
    'South Delhi': ['Hauz Khas', 'Mehrauli', 'Saket'],
    'East Delhi': ['Gandhi Nagar', 'Mayur Vihar', 'Preet Vihar'],
    'North West Delhi': ['Kanjhawala', 'Rohini', 'Saraswati Vihar'],
  },
  'Jammu and Kashmir': {
    'Srinagar': ['Harwan', 'Khonmoh', 'Qamarwari', 'Srinagar'],
    'Jammu': ['Akhnoor', 'Bishnah', 'Dansal', 'Marh', 'Nagrota', 'R.S. Pura'],
    'Baramulla': ['Baramulla', 'Pattan', 'Sopore', 'Tangmarg', 'Uri'],
  },
  'Ladakh': {
    'Leh': ['Chuchot', 'Durbuk', 'Khaltse', 'Leh', 'Nubra', 'Nyoma'],
    'Kargil': ['Drass', 'Kargil', 'Sankoo', 'Shakar Chiktan', 'Zanskar'],
  },
  'Lakshadweep': {
    'Lakshadweep': ['Agatti', 'Amini', 'Andrott', 'Kavaratti', 'Minicoy'],
  },
  'Puducherry': {
    'Puducherry': ['Ariyankuppam', 'Bahour', 'Mannadipet', 'Oulgaret', 'Villianur'],
    'Karaikal': ['Karaikal', 'Kottucherry', 'Nedungadu', 'Thirunallar'],
  },
}

export const ALL_STATES = Object.keys(TERRITORY_DATA).sort()

export function getDistrictsForState(state) {
  if (!state || !TERRITORY_DATA[state]) return []
  return Object.keys(TERRITORY_DATA[state]).sort()
}

export function getBlocksForDistrict(state, district) {
  if (!state || !district || !TERRITORY_DATA[state]?.[district]) return []
  return [...TERRITORY_DATA[state][district]].sort()
}

