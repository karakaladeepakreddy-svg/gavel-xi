// Player photos from Wikimedia Commons: file or address per player, then [author, licence, page].
var PHOTOS = {
"at": {
"Marcus Stoinis": "photos/Marcus_Stoinis.jpg",
"Phil Salt": "photos/Phil_Salt.jpg",
"James Coles": "photos/James_Coles.jpg",
"Ben Stokes": "photos/Ben_Stokes.jpg",
"Sonny Baker": "photos/Sonny_Baker.jpg",
"Sai Kishore": "photos/Sai_Kishore.jpg",
"Aiden Markram": "photos/Aiden_Markram.jpg",
"Auqib Nabi": "photos/Auqib_Nabi.jpg",
"Axar Patel": "photos/Axar_Patel.jpg",
"Bhuvneshwar Kumar": "photos/Bhuvneshwar_Kumar.jpg",
"Dan Lawrence": "photos/Dan_Lawrence.jpg",
"Devdutt Padikkal": "photos/Devdutt_Padikkal.jpg",
"Dhruv Jurel": "photos/Dhruv_Jurel.jpg",
"Hardik Pandya": "photos/Hardik_Pandya.jpg",
"Ishan Kishan": "photos/Ishan_Kishan.jpg",
"Jasprit Bumrah": "photos/Jasprit_Bumrah.jpg",
"Jofra Archer": "photos/Jofra_Archer.jpg",
"Jos Buttler": "photos/Jos_Buttler.jpg",
"KL Rahul": "photos/KL_Rahul.jpg",
"Kuldeep Yadav": "photos/Kuldeep_Yadav.jpg",
"Manish Pandey": "photos/Manish_Pandey.jpg",
"Nahid Rana": "photos/Nahid_Rana.jpg",
"Ravindra Jadeja": "photos/Ravindra_Jadeja.jpg",
"Prasidh Krishna": "photos/Prasidh_Krishna.jpg",
"Arshdeep Singh": "photos/Arshdeep_Singh.jpg",
"Mohammed Siraj": "photos/Mohammed_Siraj.jpg",
"Rohit Sharma": "photos/Rohit_Sharma.jpg",
"Prithvi Shaw": "photos/Prithvi_Shaw.jpg",
"Pat Cummins": "photos/Pat_Cummins.jpg",
"Josh Hazlewood": "photos/Josh_Hazlewood.jpg",
"Kagiso Rabada": "photos/Kagiso_Rabada.jpg",
"Josh Inglis": "photos/Josh_Inglis.jpg",
"Cameron Green": "photos/Cameron_Green.jpg",
"Rashid Khan": "photos/Rashid_Khan.jpg",
"Rinku Singh": "photos/Rinku_Singh.jpg",
"Rishabh Pant": "photos/Rishabh_Pant.jpg",
"Ruturaj Gaikwad": "photos/Ruturaj_Gaikwad.jpg",
"Sanju Samson": "photos/Sanju_Samson.jpg",
"Shai Hope": "photos/Shai_Hope.jpg",
"Shimron Hetmyer": "photos/Shimron_Hetmyer.jpg",
"Shivam Dube": "photos/Shivam_Dube.jpg",
"Shreyas Iyer": "photos/Shreyas_Iyer.jpg",
"Shubman Gill": "photos/Shubman_Gill.jpg",
"Sunil Narine": "photos/Sunil_Narine.jpg",
"Suryakumar Yadav": "photos/Suryakumar_Yadav.jpg",
"Tilak Varma": "photos/Tilak_Varma.jpg",
"Vaibhav Sooryavanshi": "photos/Vaibhav_Sooryavanshi.jpg",
"Virat Kohli": "photos/Virat_Kohli.jpg",
"Yashasvi Jaiswal": "photos/Yashasvi_Jaiswal.jpg",
"Yuzvendra Chahal": "photos/Yuzvendra_Chahal.jpg",
"Jacob Duffy": "photos/Jacob_Duffy.jpg",
"Brydon Carse": "photos/Brydon_Carse.jpg",
"Trent Boult": "photos/Trent_Boult.jpg",
"Ben Dwarshuis": "photos/Ben_Dwarshuis.jpg",
"Michael Bracewell": "photos/Michael_Bracewell.jpg",
"Jaydev Unadkat": "photos/Jaydev_Unadkat.jpg",
"Will O'Rourke": "photos/Will_O_Rourke.jpg",
"Khaleel Ahmed": "photos/Khaleel_Ahmed.jpg",
"Mayank Agarwal": "photos/Mayank_Agarwal.jpg",
"Ryan Rickelton": "photos/Ryan_Rickelton.jpg",
"Will Jacks": "photos/Will_Jacks.jpg",
"Akash Deep": "photos/Akash_Deep.jpg",
"Anshul Kamboj": "photos/Anshul_Kamboj.jpg",
"Arjun Tendulkar": "photos/Arjun_Tendulkar.jpg",
"Bevon Jacobs": "photos/Bevon_Jacobs.jpg",
"David Wiese": "photos/David_Wiese.jpg",
"Daniel Sams": "photos/Daniel_Sams.jpg",
"Deepak Chahar": "photos/Deepak_Chahar.jpg",
"Fazalhaq Farooqi": "photos/Fazalhaq_Farooqi.jpg",
"Glenn Phillips": "photos/Glenn_Phillips.jpg",
"Rasikh Salam Dar": "photos/Rasikh_Salam_Dar.jpg",
"Jamie Overton": "photos/Jamie_Overton.jpg",
"Jason Holder": "photos/Jason_Holder.jpg",
"Karun Nair": "photos/Karun_Nair.jpg",
"Krunal Pandya": "photos/Krunal_Pandya.jpg",
"Kyle Jamieson": "photos/Kyle_Jamieson.jpg",
"Lungi Ngidi": "photos/Lungi_Ngidi.jpg",
"Mohammad Nabi": "photos/Mohammad_Nabi.jpg",
"Mohammed Shami": "photos/Mohammed_Shami.jpg",
"Mujeeb Ur Rahman": "photos/Mujeeb_Ur_Rahman.jpg",
"Nitish Kumar Reddy": "photos/Nitish_Kumar_Reddy.jpg",
"Quinton de Kock": "photos/Quinton_de_Kock.jpg",
"Cooper Connolly": "photos/Cooper_Connolly.jpg",
"Wiaan Mulder": "photos/Wiaan_Mulder.jpg",
"Gerald Coetzee": "photos/Gerald_Coetzee.jpg",
"Rachin Ravindra": "photos/Rachin_Ravindra.jpg",
"Richard Gleeson": "photos/Richard_Gleeson.jpg",
"Sameer Rizvi": "photos/Sameer_Rizvi.jpg",
"Shahrukh Khan": "photos/Shahrukh_Khan.jpg",
"Suryansh Shedge": "photos/Suryansh_Shedge.jpg",
"Suyash Sharma": "photos/Suyash_Sharma.jpg",
"T Natarajan": "photos/T_Natarajan.jpg",
"Sam Curran": "photos/Sam_Curran.jpg",
"Tom Curran": "photos/Tom_Curran.jpg",
"Towhid Hridoy": "photos/Towhid_Hridoy.jpg",
"Tushar Deshpande": "photos/Tushar_Deshpande.jpg",
"Venkatesh Iyer": "photos/Venkatesh_Iyer.jpg",
"Wanindu Hasaranga": "photos/Wanindu_Hasaranga.jpg",
"Washington Sundar": "photos/Washington_Sundar.jpg",
"Taskin Ahmed": "photos/Taskin_Ahmed.jpg",
"Tom Balkin": "photos/Tom_Balkin.jpg",
"Matthew Potts": "photos/Matthew_Potts.jpg",
"Anmolpreet Singh": "photos/Anmolpreet_Singh.jpg",
"Chris Green": "photos/Chris_Green.jpg",
"Hasan Mahmud": "photos/Hasan_Mahmud.jpg",
"Ishant Sharma": "photos/Ishant_Sharma.jpg",
"Shreyas Gopal": "photos/Shreyas_Gopal.jpg",
"Reece Topley": "photos/Reece_Topley.jpg",
"Roston Chase": "photos/Roston_Chase.jpg",
"Sanvir Singh": "photos/Sanvir_Singh.jpg",
"Shamim Hossain": "https://upload.wikimedia.org/wikipedia/commons/3/32/Shamim_cricketer.jpg",
"Umesh Yadav": "photos/Umesh_Yadav.jpg",
"Umran Malik": "photos/Umran_Malik.jpg",
"Will Sutherland": "photos/Will_Sutherland.jpg",
"Abdul Samad": "https://upload.wikimedia.org/wikipedia/commons/c/c0/Abdul_Samad.png",
"Dasun Shanaka": "photos/Dasun_Shanaka.jpg",
"Dilshan Madushanka": "photos/Dilshan_Madushanka.jpg",
"Matthew Fisher": "photos/Matthew_Fisher.jpg"
},
"credits": {
"Marcus Stoinis": [
"www.davidmolloyphotography.com from Sydney, Australia",
"CC BY 2.0",
"https://commons.wikimedia.org/wiki/File:2018.01.21.15.22.25-Stoinis_(39081521620).jpg"
],
"Phil Salt": [
"Dave Morton",
"Public domain",
"https://commons.wikimedia.org/wiki/File:2_02_Phil_Salt.jpg"
],
"James Coles": [
"Dave Morton",
"Public domain",
"https://commons.wikimedia.org/wiki/File:2_45_James_Coles_mugshot.jpg"
],
"Ben Stokes": [
"Dave Morton",
"Public domain",
"https://commons.wikimedia.org/wiki/File:3_14_Captain_Ben_(cropped)_(cropped).jpg"
],
"Sonny Baker": [
"Dave Morton",
"Public domain",
"https://commons.wikimedia.org/wiki/File:3_34_Sonny_Baker_mugshot.jpg"
],
"Sai Kishore": [
"Dave Morton",
"Public domain",
"https://commons.wikimedia.org/wiki/File:4_15_Sai_Kishore.jpg"
],
"Aiden Markram": [
"Michael Sherman",
"CC BY 3.0",
"https://commons.wikimedia.org/wiki/File:Aiden_Markram_interview_after_WTC_final_2025_(cropped).png"
],
"Auqib Nabi": [
"Tungtap",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Auqib_Nabi_bowling_in_a_Ranji_Trophy_2024-25_match_against_Meghalaya_in_Shillong.jpg"
],
"Axar Patel": [
"Prime Minister's Office",
"GODL-India",
"https://commons.wikimedia.org/wiki/File:Axar_Patel_in_PMO_New_Delhi.jpg"
],
"Bhuvneshwar Kumar": [
"Akshayparmar.gu",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Bhuvneshwar_kumar_With_Rashid_Zirak_(Bhuvneshwar_Kumar_cropped).jpg"
],
"Dan Lawrence": [
"Dave Morton",
"Public domain",
"https://commons.wikimedia.org/wiki/File:Dan_Lawrence_May_2026.jpg"
],
"Devdutt Padikkal": [
"JaumeBG",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Devdutt_Padikkal.jpg"
],
"Dhruv Jurel": [
"JaumeBG",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Dhruv_Jurel.jpg"
],
"Hardik Pandya": [
"Prime Minister's Office",
"GODL-India",
"https://commons.wikimedia.org/wiki/File:Hardik_Pandya_in_PMO_New_Delhi.jpg"
],
"Ishan Kishan": [
"Tata Ipl 2022",
"CC BY 3.0",
"https://commons.wikimedia.org/wiki/File:Ishan_Kishan.jpg"
],
"Jasprit Bumrah": [
"Prime Minister's Office",
"GODL-India",
"https://commons.wikimedia.org/wiki/File:Jasprit_Bumrah_in_PMO_New_Delhi.jpg"
],
"Jofra Archer": [
"BBC News اردو",
"CC BY 3.0",
"https://commons.wikimedia.org/wiki/File:Jofra_Archer_(3).jpg"
],
"Jos Buttler": [
"Number 10",
"CC BY 2.0",
"https://commons.wikimedia.org/wiki/File:Jos_Buttler_in_2023.jpg"
],
"KL Rahul": [
"Bollywood Hungama",
"CC BY 3.0",
"https://commons.wikimedia.org/wiki/File:KL_Rahul_at_Femina_Miss_India_2018_Grand_Finale_(cropped).jpg"
],
"Kuldeep Yadav": [
"Prime Minister's Office",
"GODL-India",
"https://commons.wikimedia.org/wiki/File:Kuldeep_Yadav_in_PMO_New_Delhi.jpg"
],
"Manish Pandey": [
"Kolkata Knight Riders - Official",
"CC BY 3.0",
"https://commons.wikimedia.org/wiki/File:Manish_Pandey_(3).jpg"
],
"Nahid Rana": [
"Press Information Department",
"Public domain",
"https://commons.wikimedia.org/wiki/File:Nahid_Rana_2024_(cropped).jpg"
],
"Ravindra Jadeja": [
"Prime Minister's Office",
"GODL-India",
"https://commons.wikimedia.org/wiki/File:PM_Shri_Narendra_Modi_with_Ravindra_Jadeja_(Cropped).jpg"
],
"Prasidh Krishna": [
"JaumeBG",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Prasidh_Krishna.jpg"
],
"Arshdeep Singh": [
"Prime Minister's Office",
"GODL-India",
"https://commons.wikimedia.org/wiki/File:Prime_Minister_Of_Bharat_Shri_Narendra_Damodardas_Modi_with_Arshdeep_Singh_Family_(Cropped).jpg"
],
"Mohammed Siraj": [
"Prime Minister's Office",
"GODL-India",
"https://commons.wikimedia.org/wiki/File:Prime_Minister_Of_Bharat_Shri_Narendra_Damodardas_Modi_with_Mohammad_Siraj_(cropped).jpg"
],
"Rohit Sharma": [
"Prime Minister's Office",
"GODL-India",
"https://commons.wikimedia.org/wiki/File:Prime_Minister_Of_Bharat_Shri_Narendra_Damodardas_Modi_with_Shri_Rohit_Gurunath_Sharma_(Cropped).jpg"
],
"Prithvi Shaw": [
"CRICKETNEXT",
"CC BY 3.0",
"https://commons.wikimedia.org/wiki/File:Prithvi_shaw.png"
],
"Pat Cummins": [
"EGilham",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:RSA_vs_AUS_Day_1-47_(cropped).jpg"
],
"Josh Hazlewood": [
"EGilham",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:RSA_vs_AUS_Day_1_-_Josh_Hazlewood-1_(cropped).jpg"
],
"Kagiso Rabada": [
"EGilham",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:RSA_vs_AUS_Day_2_-_Kagiso_Rabada.jpg"
],
"Josh Inglis": [
"EGilham",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:RSA_vs_AUS_Day_3-Josh_Inglis_04.jpg"
],
"Cameron Green": [
"EGilham",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:RSA_vs_AUS_Day_4-Cameron_Green-1.jpg"
],
"Rashid Khan": [
"Afghanistan Cricket Board",
"CC BY 3.0",
"https://commons.wikimedia.org/wiki/File:Rashid_Khan.jpg"
],
"Rinku Singh": [
"Unknown authorUnknown author",
"CC0",
"https://commons.wikimedia.org/wiki/File:Rinkutinkusinghisking.jpg"
],
"Rishabh Pant": [
"Prime Minister's Office",
"GODL-India",
"https://commons.wikimedia.org/wiki/File:Rishabh_Pant.jpg"
],
"Ruturaj Gaikwad": [
"Prime Minister's Office",
"GODL-India",
"https://commons.wikimedia.org/wiki/File:Ruturaj_Gaikwad.jpeg"
],
"Sanju Samson": [
"Prime Minister's Office",
"GODL-India",
"https://commons.wikimedia.org/wiki/File:Sanju_Samson_in_PMO_New_Delhi.jpg"
],
"Shai Hope": [
"CRICKETNEXT",
"CC BY 3.0",
"https://commons.wikimedia.org/wiki/File:Shai_Hope.jpg"
],
"Shimron Hetmyer": [
"CRICKETNEXT",
"CC BY 3.0",
"https://commons.wikimedia.org/wiki/File:Shimron_Hetmyer.jpg"
],
"Shivam Dube": [
"Prime Minister's Office",
"GODL-India",
"https://commons.wikimedia.org/wiki/File:Shivam_Dube_in_PMO_New_Delhi.jpg"
],
"Shreyas Iyer": [
"https://www.bollywoodhungama.com",
"CC BY 3.0",
"https://commons.wikimedia.org/wiki/File:Shreyas_Iyer_snapped_at_the_airport_(Cropped).jpg"
],
"Shubman Gill": [
"Bollywood Hungama",
"CC BY 3.0",
"https://commons.wikimedia.org/wiki/File:Shubman_Gill_2023_(cropped).jpg"
],
"Sunil Narine": [
"Kolkata Knight Riders - Official",
"CC BY 3.0",
"https://commons.wikimedia.org/wiki/File:Sunil_Narine.jpg"
],
"Suryakumar Yadav": [
"Prime Minister's Office",
"GODL-India",
"https://commons.wikimedia.org/wiki/File:Suryakumar_Yadav_in_PMO_New_Delhi.jpg"
],
"Tilak Varma": [
"Buchi Babu Sana",
"CC BY 4.0",
"https://commons.wikimedia.org/wiki/File:Tilak_Varma_in_March_2026.png"
],
"Vaibhav Sooryavanshi": [
"Prime Minister's Office",
"GODL-India",
"https://commons.wikimedia.org/wiki/File:Vaibhav_Suryavanshi_meets_PM_Modi.jpg"
],
"Virat Kohli": [
"Prime Minister's Office",
"GODL-India",
"https://commons.wikimedia.org/wiki/File:Virat_Kohli_during_the_India_vs_Aus_4th_Test_match_at_Narendra_Modi_Stadium_on_09_March_2023.jpg"
],
"Yashasvi Jaiswal": [
"Prime Minister's Office",
"GODL-India",
"https://commons.wikimedia.org/wiki/File:Yashasvi_Jaiswal_in_PMO_New_Delhi.jpg"
],
"Yuzvendra Chahal": [
"Prime Minister's Office",
"GODL-India",
"https://commons.wikimedia.org/wiki/File:Yuzvendra_Chahal_in_PMO_New_Delhi.jpg"
],
"Jacob Duffy": [
"Dave Morton",
"Public domain",
"https://commons.wikimedia.org/wiki/File:1_01_Jacob_Duffy.jpg"
],
"Brydon Carse": [
"Dave Morton",
"Public domain",
"https://commons.wikimedia.org/wiki/File:1_24_Brydon_Carse.jpg"
],
"Trent Boult": [
"www.davidmolloyphotography.com from Sydney, Australia",
"CC BY 2.0",
"https://commons.wikimedia.org/wiki/File:2018.02.03.22.23.14-AUSvNZL_T20_AUS_innings,_SCG_(39533156665).jpg"
],
"Ben Dwarshuis": [
"QWisps",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:20261111_Dwarshuis.jpg"
],
"Michael Bracewell": [
"QWisps",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:20261222_Bracewell_(cropped).jpg"
],
"Jaydev Unadkat": [
"Dave Morton",
"Public domain",
"https://commons.wikimedia.org/wiki/File:2_09_Jaydev_Unadkat_1.jpg"
],
"Will O'Rourke": [
"Dave Morton",
"Public domain",
"https://commons.wikimedia.org/wiki/File:2_14_Will_O%27Rourke_mugshot.jpg"
],
"Khaleel Ahmed": [
"Dave Morton",
"Public domain",
"https://commons.wikimedia.org/wiki/File:2_29_Khaleel_mugshot.jpg"
],
"Mayank Agarwal": [
"Dave Morton",
"Public domain",
"https://commons.wikimedia.org/wiki/File:2_38_Agarwal_mugshot.jpg"
],
"Ryan Rickelton": [
"Dave Morton",
"Public domain",
"https://commons.wikimedia.org/wiki/File:2_40_Ryan_Rickleton.jpg"
],
"Will Jacks": [
"Dave Morton",
"Public domain",
"https://commons.wikimedia.org/wiki/File:4_20_Will_Jacks.jpg"
],
"Akash Deep": [
"JaumeBG",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Akash_Deep.jpg"
],
"Anshul Kamboj": [
"JaumeBG",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Anshul_Kamboj.jpg"
],
"Arjun Tendulkar": [
"Unknown authorUnknown author",
"CC0",
"https://commons.wikimedia.org/wiki/File:Atendulkarwedding.jpg"
],
"Bevon Jacobs": [
"JaumeBG",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Bevon_Jacobs.jpg"
],
"David Wiese": [
"NAPARAZZI",
"CC BY-SA 2.0",
"https://commons.wikimedia.org/wiki/File:DAVID_WIESE_(15702924581).jpg"
],
"Daniel Sams": [
"Neb",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Daniel_Sams_Batting.jpg"
],
"Deepak Chahar": [
"G. D. GOENKA SCHOOL, AGRA",
"CC BY 3.0",
"https://commons.wikimedia.org/wiki/File:Deepak_Chahar.jpg"
],
"Fazalhaq Farooqi": [
"Afghanistan Cricket Board Official",
"CC BY 3.0",
"https://commons.wikimedia.org/wiki/File:Fazalhaq_Farooqi.jpg"
],
"Glenn Phillips": [
"JaumeBG",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Glenn_Phillips.jpg"
],
"Rasikh Salam Dar": [
"Wani Moomin",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:IG_20231222_080959.jpg"
],
"Jamie Overton": [
"Harrias",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Jamie_Overton.jpg"
],
"Jason Holder": [
"CRICKETNEXT",
"CC BY 3.0",
"https://commons.wikimedia.org/wiki/File:Jason_Holder.jpg"
],
"Karun Nair": [
"User:Vishu@2008",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Karun_nair_With_Rashid_Zirak.jpg"
],
"Krunal Pandya": [
"Bollywood Hungama",
"CC BY 3.0",
"https://commons.wikimedia.org/wiki/File:Krunal_Pandya_and_Hardik_Pandya_(cropped)_(cropped).jpg"
],
"Kyle Jamieson": [
"Photographer - David Hollander",
"CC BY 3.0 nz",
"https://commons.wikimedia.org/wiki/File:Kyle_Jamieson_2015_(cropped).jpg"
],
"Lungi Ngidi": [
"Storm machine",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Lungi_Ngidi_2022.jpg"
],
"Mohammad Nabi": [
"K Popal",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Mohammad_Nabi-Australia.jpg"
],
"Mohammed Shami": [
"President's Secretariat",
"GODL-India",
"https://commons.wikimedia.org/wiki/File:Mohammed_Shami_Arjuna_Award_(cropped).jpg"
],
"Mujeeb Ur Rahman": [
"Afghanistan Cricket Board",
"CC BY 3.0",
"https://commons.wikimedia.org/wiki/File:Mujeeb_Ur_Rahman_celebrating.jpg"
],
"Nitish Kumar Reddy": [
"WikiWanderer261",
"CC0",
"https://commons.wikimedia.org/wiki/File:Nitish_Kumar_Reddy_BGT_2024_(cropped)_2.jpg"
],
"Quinton de Kock": [
"NAPARAZZI",
"CC BY-SA 2.0",
"https://commons.wikimedia.org/wiki/File:QUINTON_DE_KOCK_(15681398316).jpg"
],
"Cooper Connolly": [
"EGilham",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:RSA_vs_AUS_Day_-Cooper_Connolly-1.jpg"
],
"Wiaan Mulder": [
"EGilham",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:RSA_vs_AUS_Day_2-38.jpg"
],
"Gerald Coetzee": [
"EGilham",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:RSA_vs_AUS_Day_2_-_Gerald_Coetzee.jpg"
],
"Rachin Ravindra": [
"JaumeBG",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Rachin_Ravindra.jpg"
],
"Richard Gleeson": [
"Charltonkyle",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Richard_Gleeson.jpg"
],
"Sameer Rizvi": [
"Akshayparmar.gu",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Sameer_rizvi_With_Rashid_Zirak.jpg"
],
"Shahrukh Khan": [
"Dee03",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Shahrukh_Khan.jpg"
],
"Suryansh Shedge": [
"Unknown authorUnknown author",
"CC BY 4.0",
"https://commons.wikimedia.org/wiki/File:Suryansh_Shedge.jpg"
],
"Suyash Sharma": [
"Kolkata Knight Riders",
"CC BY 3.0",
"https://commons.wikimedia.org/wiki/File:Suyash_Sharma.png"
],
"T Natarajan": [
"Dee03",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:T_Natarajan.jpg"
],
"Sam Curran": [
"Number 10",
"CC BY 2.0",
"https://commons.wikimedia.org/wiki/File:The_Prime_Minister_welcomes_the_World_Cup_winning_cricketers_(52764650104)_-_Sam_Curran_(cropped).jpg"
],
"Tom Curran": [
"Ytfc23",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Tom_Curran_cricketer.jpg"
],
"Towhid Hridoy": [
"Niriho khoka",
"CC BY 4.0",
"https://commons.wikimedia.org/wiki/File:Towhid_Hridoy.jpg"
],
"Tushar Deshpande": [
"Dee03",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Tushar_Deshpande.jpg"
],
"Venkatesh Iyer": [
"Kolkata Knight Riders",
"CC BY 3.0",
"https://commons.wikimedia.org/wiki/File:Venkatesh_Iyer.png"
],
"Wanindu Hasaranga": [
"04 ATM 04",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Waniya.jpg"
],
"Washington Sundar": [
"Dee03",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Washington_Sundar.jpg"
],
"Taskin Ahmed": [
"Press Information Department",
"Public domain",
"https://commons.wikimedia.org/wiki/File:2023-08-05_Prime_Minister_Sheikh_Hasina_presents_Sheikh_Kamal_National_Sports_Council_Award_(PID-0014441)_(cropped).jpg"
],
"Tom Balkin": [
"QWisps",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:20261226_Balkin_-_01.jpg"
],
"Matthew Potts": [
"Dave Morton",
"Public domain",
"https://commons.wikimedia.org/wiki/File:2_14_Matthew_Potts_mugshot.jpg"
],
"Anmolpreet Singh": [
"Dee03",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Anmolpreet_Singh_2.jpg"
],
"Chris Green": [
"Servite et contribuere",
"CC0",
"https://commons.wikimedia.org/wiki/File:Cricketer_Chris_Green_Oran_Park_26_October_2025.jpg"
],
"Hasan Mahmud": [
"Press Information Department",
"Public domain",
"https://commons.wikimedia.org/wiki/File:Hasan_Mahmud_(cricketer),_2024_(cropped).jpg"
],
"Ishant Sharma": [
"Dee03",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Ishant_Sharma_4.jpg"
],
"Shreyas Gopal": [
"CRICKETNEXT",
"CC BY 3.0",
"https://commons.wikimedia.org/wiki/File:Rajasthan_Royals_player_Shreyas_Gopal_in_a_post-match_presentation_during_2019_Indian_Premier_League.png"
],
"Reece Topley": [
"Kyle Andrews",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Reece_Topley_(cropped).png"
],
"Roston Chase": [
"Calistemon",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Roston_Chase_batting_at_Perth_Stadium,_First_Test_Australia_versus_West_Indies,_2_December_2022_09.jpg"
],
"Sanvir Singh": [
"Dee03",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Sanvir_Singh.jpg"
],
"Shamim Hossain": [
"DelwarHossain",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Shamim_cricketer.jpg"
],
"Umesh Yadav": [
"Dee03",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Umesh_Yadav.jpg"
],
"Umran Malik": [
"Gorav Sharma",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Umran_Malik_in_GGM.jpg"
],
"Will Sutherland": [
"@evermorestation on Twitter",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Will_Sutherland_2023_BBL_(cropped).png"
],
"Abdul Samad": [
"SunrisersIPL",
"CC BY 3.0",
"https://commons.wikimedia.org/wiki/File:Abdul_Samad.png"
],
"Dasun Shanaka": [
"04 ATM 04",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Dasun_Shanaka_in_2022.jpg"
],
"Dilshan Madushanka": [
"Massimo jay",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Dilshan_madushanka_crick.jpg"
],
"Matthew Fisher": [
"Dave Morton",
"PDM-owner",
"https://commons.wikimedia.org/wiki/File:Matthew_Fisher_(51224246300)_(cropped).jpg"
]
}
};
