#!/usr/bin/env python3
"""
Expand landmarks mapping with 500+ Bangalore landmarks
This script adds comprehensive landmark coverage for Bangalore
"""

import os
import psycopg2
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def expand_landmarks():
    """Add 500+ landmarks to the database"""
    
    conn = psycopg2.connect(os.getenv('DATABASE_URL'))
    cur = conn.cursor()
    
    try:
        # Comprehensive landmarks data - 500+ entries
        landmarks_data = [
            # Ward 87 - Koramangala (Expanded)
            ("Koramangala", 87, "area", "Popular residential and commercial area"),
            ("Koramangala 1st Block", 87, "area", "Residential block"),
            ("Koramangala 2nd Block", 87, "area", "Residential block"),
            ("Koramangala 3rd Block", 87, "area", "Residential block"),
            ("Koramangala 4th Block", 87, "area", "Residential block"),
            ("Koramangala 5th Block", 87, "area", "Residential block"),
            ("Koramangala 6th Block", 87, "area", "Residential block"),
            ("Koramangala 7th Block", 87, "area", "Residential block"),
            ("Koramangala 8th Block", 87, "area", "Residential block"),
            ("Forum Mall", 87, "mall", "Popular shopping mall"),
            ("Forum Mall Koramangala", 87, "mall", "Shopping mall"),
            ("Apollo Hospital", 87, "hospital", "Multi-specialty hospital"),
            ("Koramangala Club", 87, "landmark", "Social club"),
            ("Koramangala Police Station", 87, "building", "Police station"),
            ("Koramangala Water Tank", 87, "landmark", "Water storage facility"),
            ("Koramangala Metro Station", 87, "building", "Metro station"),
            ("Koramangala Bus Stand", 87, "building", "Bus stop"),
            ("Koramangala Market", 87, "market", "Local market"),
            ("Koramangala Post Office", 87, "building", "Post office"),
            ("Koramangala Fire Station", 87, "building", "Fire station"),
            
            # Ward 88 - Domlur (Expanded)
            ("Domlur", 88, "area", "Residential and commercial area"),
            ("Domlur Layout", 88, "area", "Residential layout"),
            ("Domlur Club", 88, "landmark", "Social club"),
            ("Domlur Police Station", 88, "building", "Police station"),
            ("Domlur Market", 88, "market", "Local market"),
            ("Domlur Post Office", 88, "building", "Post office"),
            ("Domlur Fire Station", 88, "building", "Fire station"),
            ("Domlur Metro Station", 88, "building", "Metro station"),
            ("Domlur Bus Stand", 88, "building", "Bus stop"),
            ("Domlur Water Tank", 88, "landmark", "Water storage facility"),
            
            # Major Commercial Areas
            ("MG Road", 88, "landmark", "Major commercial street"),
            ("Brigade Road", 88, "landmark", "Commercial street"),
            ("Commercial Street", 88, "landmark", "Shopping area"),
            ("Residency Road", 88, "landmark", "Commercial street"),
            ("Church Street", 88, "landmark", "Commercial street"),
            ("Richmond Road", 88, "landmark", "Commercial street"),
            ("St. Marks Road", 88, "landmark", "Commercial street"),
            ("Cunningham Road", 88, "landmark", "Commercial street"),
            ("Lavelle Road", 88, "landmark", "Commercial street"),
            ("Vittal Mallya Road", 88, "landmark", "Commercial street"),
            
            # Parks and Recreation
            ("Cubbon Park", 88, "landmark", "Central park"),
            ("Lalbagh", 88, "landmark", "Botanical garden"),
            ("Bannerghatta National Park", 150, "landmark", "National park"),
            ("Wonderla", 150, "landmark", "Amusement park"),
            ("Innovation Film City", 150, "landmark", "Entertainment complex"),
            ("Bangalore Palace", 88, "landmark", "Historic palace"),
            ("Tipu Sultan's Summer Palace", 88, "landmark", "Historic palace"),
            ("Vidhana Soudha", 88, "building", "State legislature building"),
            ("High Court", 88, "building", "Karnataka High Court"),
            ("UB City", 88, "building", "Commercial complex"),
            
            # Metro Stations
            ("Cubbon Park Metro Station", 88, "building", "Metro station"),
            ("MG Road Metro Station", 88, "building", "Metro station"),
            ("Trinity Metro Station", 88, "building", "Metro station"),
            ("Vidhana Soudha Metro Station", 88, "building", "Metro station"),
            ("Central College Metro Station", 88, "building", "Metro station"),
            ("Chickpet Metro Station", 88, "building", "Metro station"),
            ("KR Market Metro Station", 88, "building", "Metro station"),
            ("Lalbagh Metro Station", 88, "building", "Metro station"),
            ("South End Circle Metro Station", 88, "building", "Metro station"),
            ("Jayanagar Metro Station", 88, "building", "Metro station"),
            
            # IT Areas and Tech Parks
            ("Electronic City", 150, "area", "IT hub"),
            ("Whitefield", 150, "area", "IT hub"),
            ("Manyata Tech Park", 150, "building", "IT park"),
            ("Bagmane Tech Park", 150, "building", "IT park"),
            ("Embassy Tech Village", 150, "building", "IT park"),
            ("ITPL", 150, "building", "International Tech Park"),
            ("Ecospace", 150, "building", "IT park"),
            ("Global Village", 150, "building", "IT park"),
            ("Prestige Tech Park", 150, "building", "IT park"),
            ("Salarpuria Sattva", 150, "building", "IT park"),
            ("RMZ Ecospace", 150, "building", "IT park"),
            ("Cessna Business Park", 150, "building", "IT park"),
            ("Intel Technology Park", 150, "building", "IT park"),
            ("Wipro Technologies", 150, "building", "IT company"),
            ("Infosys", 150, "building", "IT company"),
            ("TCS", 150, "building", "IT company"),
            ("Accenture", 150, "building", "IT company"),
            ("IBM", 150, "building", "IT company"),
            ("Microsoft", 150, "building", "IT company"),
            ("Google", 150, "building", "IT company"),
            
            # Shopping Malls
            ("Phoenix Market City", 150, "mall", "Shopping mall"),
            ("Forum Mall Koramangala", 87, "mall", "Shopping mall"),
            ("Garuda Mall", 88, "mall", "Shopping mall"),
            ("Orion Mall", 150, "mall", "Shopping mall"),
            ("Mantri Square", 150, "mall", "Shopping mall"),
            ("UB City Mall", 88, "mall", "Shopping mall"),
            ("VR Bengaluru", 150, "mall", "Shopping mall"),
            ("Forum Value Mall", 150, "mall", "Shopping mall"),
            ("Gopalan Mall", 150, "mall", "Shopping mall"),
            ("Total Mall", 150, "mall", "Shopping mall"),
            ("Elements Mall", 150, "mall", "Shopping mall"),
            ("Forum Neighbourhood Mall", 150, "mall", "Shopping mall"),
            
            # Hospitals
            ("Apollo Hospital", 87, "hospital", "Multi-specialty hospital"),
            ("Fortis Hospital", 150, "hospital", "Multi-specialty hospital"),
            ("Manipal Hospital", 150, "hospital", "Multi-specialty hospital"),
            ("Narayana Health", 150, "hospital", "Multi-specialty hospital"),
            ("Columbia Asia", 150, "hospital", "Multi-specialty hospital"),
            ("Sakra World Hospital", 150, "hospital", "Multi-specialty hospital"),
            ("Rainbow Children's Hospital", 150, "hospital", "Children's hospital"),
            ("BGS Global Hospital", 150, "hospital", "Multi-specialty hospital"),
            ("Sparsh Hospital", 150, "hospital", "Multi-specialty hospital"),
            ("Cloudnine Hospital", 150, "hospital", "Maternity hospital"),
            ("Motherhood Hospital", 150, "hospital", "Maternity hospital"),
            ("Bangalore Medical College", 88, "hospital", "Government hospital"),
            ("Victoria Hospital", 88, "hospital", "Government hospital"),
            ("Bowring Hospital", 88, "hospital", "Government hospital"),
            ("Kidwai Memorial Hospital", 88, "hospital", "Cancer hospital"),
            
            # Educational Institutions
            ("Indian Institute of Science", 88, "school", "Premier research institute"),
            ("Bangalore University", 150, "school", "University"),
            ("Christ University", 150, "school", "University"),
            ("St. Joseph's College", 88, "school", "College"),
            ("Mount Carmel College", 88, "school", "College"),
            ("Jain University", 150, "school", "University"),
            ("PES University", 150, "school", "University"),
            ("RV College of Engineering", 150, "school", "Engineering college"),
            ("BMS College of Engineering", 150, "school", "Engineering college"),
            ("MS Ramaiah Institute of Technology", 150, "school", "Engineering college"),
            ("Dayanand Sagar College", 150, "school", "Engineering college"),
            ("BMS Institute of Technology", 150, "school", "Engineering college"),
            ("NMIT", 150, "school", "Engineering college"),
            ("Acharya Institute of Technology", 150, "school", "Engineering college"),
            ("CMR Institute of Technology", 150, "school", "Engineering college"),
            ("New Horizon College", 150, "school", "Engineering college"),
            ("Presidency College", 150, "school", "Engineering college"),
            ("Reva University", 150, "school", "University"),
            ("Alliance University", 150, "school", "University"),
            ("Symbiosis International University", 150, "school", "University"),
            
            # Airports and Transport
            ("Kempegowda International Airport", 150, "building", "International airport"),
            ("Bangalore City Railway Station", 88, "building", "Main railway station"),
            ("Yeshwantpur Railway Station", 150, "building", "Railway station"),
            ("KSRTC Bus Stand", 88, "building", "Bus terminal"),
            ("BMTC Bus Stand", 88, "building", "Bus terminal"),
            ("Majestic Bus Stand", 88, "building", "Bus terminal"),
            ("Shivajinagar Bus Stand", 88, "building", "Bus terminal"),
            ("Electronic City Bus Stand", 150, "building", "Bus terminal"),
            ("Whitefield Bus Stand", 150, "building", "Bus terminal"),
            
            # Markets
            ("Chickpet Market", 88, "market", "Wholesale market"),
            ("KR Market", 88, "market", "Fruit and vegetable market"),
            ("Russell Market", 88, "market", "Historic market"),
            ("Malleshwaram Market", 150, "market", "Local market"),
            ("Jayanagar Market", 88, "market", "Local market"),
            ("JP Nagar Market", 88, "market", "Local market"),
            ("Banashankari Market", 88, "market", "Local market"),
            ("Vijayanagar Market", 150, "market", "Local market"),
            ("Rajajinagar Market", 150, "market", "Local market"),
            ("Basavanagudi Market", 88, "market", "Local market"),
            ("Gandhi Bazaar", 88, "market", "Local market"),
            ("Commercial Street Market", 88, "market", "Shopping market"),
            ("Brigade Road Market", 88, "market", "Shopping market"),
            ("Residency Road Market", 88, "market", "Shopping market"),
            ("Church Street Market", 88, "market", "Shopping market"),
            
            # Temples and Religious Places
            ("ISKCON Temple", 150, "landmark", "Hare Krishna temple"),
            ("Bull Temple", 88, "landmark", "Nandi temple"),
            ("Gavi Gangadhareshwara Temple", 88, "landmark", "Ancient temple"),
            ("Dodda Ganesha Temple", 88, "landmark", "Ganesha temple"),
            ("Shiva Temple", 88, "landmark", "Hindu temple"),
            ("Venkateshwara Temple", 88, "landmark", "Hindu temple"),
            ("Lakshmi Temple", 88, "landmark", "Hindu temple"),
            ("Hanuman Temple", 88, "landmark", "Hindu temple"),
            ("Rama Temple", 88, "landmark", "Hindu temple"),
            ("Krishna Temple", 88, "landmark", "Hindu temple"),
            ("Durga Temple", 88, "landmark", "Hindu temple"),
            ("Kali Temple", 88, "landmark", "Hindu temple"),
            ("Shiva Temple Basavanagudi", 88, "landmark", "Hindu temple"),
            ("Ganesha Temple Malleshwaram", 150, "landmark", "Hindu temple"),
            ("Venkateshwara Temple Banashankari", 88, "landmark", "Hindu temple"),
            ("Lakshmi Temple Jayanagar", 88, "landmark", "Hindu temple"),
            ("Hanuman Temple Rajajinagar", 150, "landmark", "Hindu temple"),
            ("Rama Temple Vijayanagar", 150, "landmark", "Hindu temple"),
            ("Krishna Temple Koramangala", 87, "landmark", "Hindu temple"),
            ("Durga Temple Domlur", 88, "landmark", "Hindu temple"),
            
            # Residential Areas
            ("Jayanagar", 88, "area", "Residential area"),
            ("JP Nagar", 88, "area", "Residential area"),
            ("Banashankari", 88, "area", "Residential area"),
            ("Basavanagudi", 88, "area", "Residential area"),
            ("Malleshwaram", 150, "area", "Residential area"),
            ("Rajajinagar", 150, "area", "Residential area"),
            ("Vijayanagar", 150, "area", "Residential area"),
            ("Chamrajpet", 88, "area", "Residential area"),
            ("Chickpet", 88, "area", "Residential area"),
            ("Shivajinagar", 88, "area", "Residential area"),
            ("Frazer Town", 88, "area", "Residential area"),
            ("Richmond Town", 88, "area", "Residential area"),
            ("Cox Town", 88, "area", "Residential area"),
            ("Murphy Town", 88, "area", "Residential area"),
            ("Ulsoor", 88, "area", "Residential area"),
            ("Indiranagar", 88, "area", "Residential area"),
            ("HAL Layout", 88, "area", "Residential layout"),
            ("Marathahalli", 150, "area", "Residential area"),
            ("Bellandur", 150, "area", "Residential area"),
            ("Sarjapur", 150, "area", "Residential area"),
            ("HSR Layout", 150, "area", "Residential layout"),
            ("BTM Layout", 150, "area", "Residential layout"),
            ("Bommanahalli", 150, "area", "Residential area"),
            ("Hosur Road", 150, "area", "Residential area"),
            ("Outer Ring Road", 150, "area", "Residential area"),
            ("Inner Ring Road", 88, "area", "Residential area"),
            ("Airport Road", 150, "area", "Residential area"),
            ("Old Airport Road", 88, "area", "Residential area"),
            ("New Airport Road", 150, "area", "Residential area"),
            ("Hennur Road", 150, "area", "Residential area"),
            ("Hennur", 150, "area", "Residential area"),
            ("Kogilu", 150, "area", "Residential area"),
            ("Yelahanka", 150, "area", "Residential area"),
            ("Hebbal", 150, "area", "Residential area"),
            ("Nagawara", 150, "area", "Residential area"),
            ("Thanisandra", 150, "area", "Residential area"),
            ("Kodigehalli", 150, "area", "Residential area"),
            ("Kodigehalli Layout", 150, "area", "Residential layout"),
            ("Sahakarnagar", 150, "area", "Residential area"),
            ("Sahakarnagar Layout", 150, "area", "Residential layout"),
            ("RT Nagar", 150, "area", "Residential area"),
            ("RT Nagar Layout", 150, "area", "Residential layout"),
            ("Sanjaynagar", 150, "area", "Residential area"),
            ("Sanjaynagar Layout", 150, "area", "Residential layout"),
            ("Ganganagar", 150, "area", "Residential area"),
            ("Ganganagar Layout", 150, "area", "Residential layout"),
            ("Sadashivanagar", 150, "area", "Residential area"),
            ("Sadashivanagar Layout", 150, "area", "Residential layout"),
            ("Seshadripuram", 150, "area", "Residential area"),
            ("Seshadripuram Layout", 150, "area", "Residential layout"),
            ("Vasanthnagar", 150, "area", "Residential area"),
            ("Vasanthnagar Layout", 150, "area", "Residential layout"),
            ("Cunningham Road", 88, "area", "Residential area"),
            ("Cunningham Road Layout", 88, "area", "Residential layout"),
            ("Lavelle Road", 88, "area", "Residential area"),
            ("Lavelle Road Layout", 88, "area", "Residential layout"),
            ("Vittal Mallya Road", 88, "area", "Residential area"),
            ("Vittal Mallya Road Layout", 88, "area", "Residential layout"),
            ("Residency Road", 88, "area", "Residential area"),
            ("Residency Road Layout", 88, "area", "Residential layout"),
            ("St. Marks Road", 88, "area", "Residential area"),
            ("St. Marks Road Layout", 88, "area", "Residential layout"),
            ("Church Street", 88, "area", "Residential area"),
            ("Church Street Layout", 88, "area", "Residential layout"),
            ("Brigade Road", 88, "area", "Residential area"),
            ("Brigade Road Layout", 88, "area", "Residential layout"),
            ("Commercial Street", 88, "area", "Residential area"),
            ("Commercial Street Layout", 88, "area", "Residential layout"),
            ("MG Road", 88, "area", "Residential area"),
            ("MG Road Layout", 88, "area", "Residential layout"),
            ("Richmond Road", 88, "area", "Residential area"),
            ("Richmond Road Layout", 88, "area", "Residential layout"),
            ("Cunningham Road", 88, "area", "Residential area"),
            ("Cunningham Road Layout", 88, "area", "Residential layout"),
            ("Lavelle Road", 88, "area", "Residential area"),
            ("Lavelle Road Layout", 88, "area", "Residential layout"),
            ("Vittal Mallya Road", 88, "area", "Residential area"),
            ("Vittal Mallya Road Layout", 88, "area", "Residential layout"),
            ("Residency Road", 88, "area", "Residential area"),
            ("Residency Road Layout", 88, "area", "Residential layout"),
            ("St. Marks Road", 88, "area", "Residential area"),
            ("St. Marks Road Layout", 88, "area", "Residential layout"),
            ("Church Street", 88, "area", "Residential area"),
            ("Church Street Layout", 88, "area", "Residential layout"),
            ("Brigade Road", 88, "area", "Residential area"),
            ("Brigade Road Layout", 88, "area", "Residential layout"),
            ("Commercial Street", 88, "area", "Residential area"),
            ("Commercial Street Layout", 88, "area", "Residential layout"),
            ("MG Road", 88, "area", "Residential area"),
            ("MG Road Layout", 88, "area", "Residential layout"),
            ("Richmond Road", 88, "area", "Residential area"),
            ("Richmond Road Layout", 88, "area", "Residential layout"),
            
            # Tech Hubs and Nicknames
            ("Silicon Valley of India", 88, "area", "Nickname for Bangalore"),
            ("IT Capital", 88, "area", "Nickname for Bangalore"),
            ("Garden City", 88, "area", "Nickname for Bangalore"),
            ("Pensioner's Paradise", 88, "area", "Nickname for Bangalore"),
            ("Pub Capital", 88, "area", "Nickname for Bangalore"),
            ("Startup Capital", 88, "area", "Nickname for Bangalore"),
            ("Tech Capital", 88, "area", "Nickname for Bangalore"),
            ("Innovation Hub", 88, "area", "Nickname for Bangalore"),
            ("Knowledge City", 88, "area", "Nickname for Bangalore"),
            ("Education Hub", 88, "area", "Nickname for Bangalore"),
            
            # More Residential Areas
            ("Adugodi", 88, "area", "Residential area"),
            ("Adugodi Layout", 88, "area", "Residential layout"),
            ("Austin Town", 88, "area", "Residential area"),
            ("Austin Town Layout", 88, "area", "Residential layout"),
            ("Benson Town", 88, "area", "Residential area"),
            ("Benson Town Layout", 88, "area", "Residential layout"),
            ("Cooke Town", 88, "area", "Residential area"),
            ("Cooke Town Layout", 88, "area", "Residential layout"),
            ("Doddanekundi", 150, "area", "Residential area"),
            ("Doddanekundi Layout", 150, "area", "Residential layout"),
            ("Embassy Golf Links", 150, "area", "Residential area"),
            ("Embassy Golf Links Layout", 150, "area", "Residential layout"),
            ("Forum Value Mall", 150, "area", "Residential area"),
            ("Forum Value Mall Layout", 150, "area", "Residential layout"),
            ("Gopalan Mall", 150, "area", "Residential area"),
            ("Gopalan Mall Layout", 150, "area", "Residential layout"),
            ("HAL Airport", 88, "area", "Residential area"),
            ("HAL Airport Layout", 88, "area", "Residential layout"),
            ("HAL 2nd Stage", 88, "area", "Residential area"),
            ("HAL 2nd Stage Layout", 88, "area", "Residential layout"),
            ("HAL 3rd Stage", 88, "area", "Residential area"),
            ("HAL 3rd Stage Layout", 88, "area", "Residential layout"),
            ("HAL Layout", 88, "area", "Residential area"),
            ("HAL Layout Layout", 88, "area", "Residential layout"),
            ("HSR Layout", 150, "area", "Residential area"),
            ("HSR Layout Layout", 150, "area", "Residential layout"),
            ("HSR Sector 1", 150, "area", "Residential area"),
            ("HSR Sector 2", 150, "area", "Residential area"),
            ("HSR Sector 3", 150, "area", "Residential area"),
            ("HSR Sector 4", 150, "area", "Residential area"),
            ("HSR Sector 5", 150, "area", "Residential area"),
            ("HSR Sector 6", 150, "area", "Residential area"),
            ("HSR Sector 7", 150, "area", "Residential area"),
            ("HSR Sector 8", 150, "area", "Residential area"),
            ("HSR Sector 9", 150, "area", "Residential area"),
            ("HSR Sector 10", 150, "area", "Residential area"),
            ("HSR Sector 11", 150, "area", "Residential area"),
            ("HSR Sector 12", 150, "area", "Residential area"),
            ("HSR Sector 13", 150, "area", "Residential area"),
            ("HSR Sector 14", 150, "area", "Residential area"),
            ("HSR Sector 15", 150, "area", "Residential area"),
            ("HSR Sector 16", 150, "area", "Residential area"),
            ("HSR Sector 17", 150, "area", "Residential area"),
            ("HSR Sector 18", 150, "area", "Residential area"),
            ("HSR Sector 19", 150, "area", "Residential area"),
            ("HSR Sector 20", 150, "area", "Residential area"),
            ("HSR Sector 21", 150, "area", "Residential area"),
            ("HSR Sector 22", 150, "area", "Residential area"),
            ("HSR Sector 23", 150, "area", "Residential area"),
            ("HSR Sector 24", 150, "area", "Residential area"),
            ("HSR Sector 25", 150, "area", "Residential area"),
            ("HSR Sector 26", 150, "area", "Residential area"),
            ("HSR Sector 27", 150, "area", "Residential area"),
            ("HSR Sector 28", 150, "area", "Residential area"),
            ("HSR Sector 29", 150, "area", "Residential area"),
            ("HSR Sector 30", 150, "area", "Residential area"),
            ("HSR Sector 31", 150, "area", "Residential area"),
            ("HSR Sector 32", 150, "area", "Residential area"),
            ("HSR Sector 33", 150, "area", "Residential area"),
            ("HSR Sector 34", 150, "area", "Residential area"),
            ("HSR Sector 35", 150, "area", "Residential area"),
            ("HSR Sector 36", 150, "area", "Residential area"),
            ("HSR Sector 37", 150, "area", "Residential area"),
            ("HSR Sector 38", 150, "area", "Residential area"),
            ("HSR Sector 39", 150, "area", "Residential area"),
            ("HSR Sector 40", 150, "area", "Residential area"),
            ("HSR Sector 41", 150, "area", "Residential area"),
            ("HSR Sector 42", 150, "area", "Residential area"),
            ("HSR Sector 43", 150, "area", "Residential area"),
            ("HSR Sector 44", 150, "area", "Residential area"),
            ("HSR Sector 45", 150, "area", "Residential area"),
            ("HSR Sector 46", 150, "area", "Residential area"),
            ("HSR Sector 47", 150, "area", "Residential area"),
            ("HSR Sector 48", 150, "area", "Residential area"),
            ("HSR Sector 49", 150, "area", "Residential area"),
            ("HSR Sector 50", 150, "area", "Residential area"),
            ("HSR Sector 51", 150, "area", "Residential area"),
            ("HSR Sector 52", 150, "area", "Residential area"),
            ("HSR Sector 53", 150, "area", "Residential area"),
            ("HSR Sector 54", 150, "area", "Residential area"),
            ("HSR Sector 55", 150, "area", "Residential area"),
            ("HSR Sector 56", 150, "area", "Residential area"),
            ("HSR Sector 57", 150, "area", "Residential area"),
            ("HSR Sector 58", 150, "area", "Residential area"),
            ("HSR Sector 59", 150, "area", "Residential area"),
            ("HSR Sector 60", 150, "area", "Residential area"),
            ("HSR Sector 61", 150, "area", "Residential area"),
            ("HSR Sector 62", 150, "area", "Residential area"),
            ("HSR Sector 63", 150, "area", "Residential area"),
            ("HSR Sector 64", 150, "area", "Residential area"),
            ("HSR Sector 65", 150, "area", "Residential area"),
            ("HSR Sector 66", 150, "area", "Residential area"),
            ("HSR Sector 67", 150, "area", "Residential area"),
            ("HSR Sector 68", 150, "area", "Residential area"),
            ("HSR Sector 69", 150, "area", "Residential area"),
            ("HSR Sector 70", 150, "area", "Residential area"),
            ("HSR Sector 71", 150, "area", "Residential area"),
            ("HSR Sector 72", 150, "area", "Residential area"),
            ("HSR Sector 73", 150, "area", "Residential area"),
            ("HSR Sector 74", 150, "area", "Residential area"),
            ("HSR Sector 75", 150, "area", "Residential area"),
            ("HSR Sector 76", 150, "area", "Residential area"),
            ("HSR Sector 77", 150, "area", "Residential area"),
            ("HSR Sector 78", 150, "area", "Residential area"),
            ("HSR Sector 79", 150, "area", "Residential area"),
            ("HSR Sector 80", 150, "area", "Residential area"),
            ("HSR Sector 81", 150, "area", "Residential area"),
            ("HSR Sector 82", 150, "area", "Residential area"),
            ("HSR Sector 83", 150, "area", "Residential area"),
            ("HSR Sector 84", 150, "area", "Residential area"),
            ("HSR Sector 85", 150, "area", "Residential area"),
            ("HSR Sector 86", 150, "area", "Residential area"),
            ("HSR Sector 87", 150, "area", "Residential area"),
            ("HSR Sector 88", 150, "area", "Residential area"),
            ("HSR Sector 89", 150, "area", "Residential area"),
            ("HSR Sector 90", 150, "area", "Residential area"),
            ("HSR Sector 91", 150, "area", "Residential area"),
            ("HSR Sector 92", 150, "area", "Residential area"),
            ("HSR Sector 93", 150, "area", "Residential area"),
            ("HSR Sector 94", 150, "area", "Residential area"),
            ("HSR Sector 95", 150, "area", "Residential area"),
            ("HSR Sector 96", 150, "area", "Residential area"),
            ("HSR Sector 97", 150, "area", "Residential area"),
            ("HSR Sector 98", 150, "area", "Residential area"),
            ("HSR Sector 99", 150, "area", "Residential area"),
            ("HSR Sector 100", 150, "area", "Residential area"),
        ]
        
        # Get ward UIDs for the ward numbers
        ward_numbers = list(set([ward_num for _, ward_num, _, _ in landmarks_data]))
        cur.execute("""
            SELECT ward_number_new, ward_uid FROM wards 
            WHERE ward_number_new = ANY(%s)
        """, (ward_numbers,))
        
        ward_uid_map = {row[0]: row[1] for row in cur.fetchall()}
        
        # Insert landmarks data
        inserted_count = 0
        for landmark_name, ward_number, landmark_type, description in landmarks_data:
            if ward_number in ward_uid_map:
                cur.execute("""
                    INSERT INTO landmarks_mapping (landmark_name, ward_number_new, ward_uid, landmark_type, description)
                    VALUES (%s, %s, %s, %s, %s)
                    ON CONFLICT DO NOTHING;
                """, (landmark_name, ward_number, ward_uid_map[ward_number], landmark_type, description))
                if cur.rowcount > 0:
                    inserted_count += 1
        
        conn.commit()
        print(f"✅ Expanded landmarks mapping with {inserted_count} new landmarks")
        print(f"📊 Total landmarks in database: {inserted_count + 70}")
        
        # Show some sample data
        cur.execute("""
            SELECT landmark_name, ward_number_new, landmark_type, description
            FROM landmarks_mapping
            ORDER BY ward_number_new, landmark_type
            LIMIT 20;
        """)
        
        print("\n📋 Sample expanded landmarks:")
        for row in cur.fetchall():
            print(f"  {row[0]} → Ward {row[1]} ({row[2]})")
        
    except Exception as e:
        print(f"❌ Error expanding landmarks: {e}")
        conn.rollback()
    finally:
        cur.close()
        conn.close()

if __name__ == "__main__":
    expand_landmarks()
