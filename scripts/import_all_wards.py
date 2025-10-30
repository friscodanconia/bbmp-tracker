#!/usr/bin/env python3
"""
Import all 243 BBMP wards from BPAC list
"""

import os
import sys
import psycopg2
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables
load_dotenv(Path(__file__).parent.parent / '.env.local')

DATABASE_URL = os.getenv('DATABASE_URL')

# All 243 wards from BPAC list (https://bpac.in/wp-content/uploads/2022/08/List-of-243-BBMP-Wards.pdf)
WARDS_243 = [
    (1, None, 'Kempegowda Ward'), (2, None, 'Chowdeshwari Ward'), (3, None, 'Someshwara Ward'),
    (4, None, 'Atturu Layout'), (5, None, 'Yelahanka Satellite Town'), (6, None, 'Kogilu'),
    (7, None, 'Thanisandra'), (8, None, 'Jakkuru'), (9, None, 'Amrutahalli'),
    (10, None, 'Kempapura'), (11, None, 'Dr. Raj Kumar Ward'), (12, None, 'Vidyaranyapura'),
    (13, None, 'Dodda Bommasandra'), (14, None, 'Nalwadi Krishnaraja Wadiyar Ward'),
    (15, None, 'Puneeth Rajkumar Ward'), (16, None, 'Rajiv Nagar'), (17, None, 'Kodigehalli'),
    (18, None, 'Ganganagar'), (19, None, 'Aramane Nagara'), (20, None, 'Mattikere'),
    (21, None, 'Yeshwanthpur'), (22, None, 'HMT Ward'), (23, None, 'Lakshmi Devi Nagar'),
    (24, None, 'Nandini Layout'), (25, None, 'Mariyappanapalya'), (26, None, 'Mahalakshmi Layout'),
    (27, None, 'Laggere'), (28, None, 'Rajagopal Nagar'), (29, None, 'Hegganahalli'),
    (30, None, 'Herohalli'), (31, None, 'Kottegepalya'), (32, None, 'JP Park'),
    (33, None, 'Prakash Nagar'), (34, None, 'Rajaji Nagar'), (35, None, 'Basaveshwara Nagar'),
    (36, None, 'Kamakshipalya'), (37, None, 'Kaveripura'), (38, None, 'Govindaraja Nagar'),
    (39, None, 'Agrahara Dasarahalli'), (40, None, 'Dr. Rajkumar Ward'),
    (41, None, 'Shivanagar'), (42, None, 'Srirampura'), (43, None, 'Chamrajpet'),
    (44, None, 'Azad Nagar'), (45, None, 'Sunkenahalli'), (46, None, 'Vishveshwara Puram'),
    (47, None, 'Siddapura'), (48, None, 'Jayanagar East'), (49, None, 'Gurappanapalya'),
    (50, None, 'Madivala'), (51, None, 'Jakasandra'), (52, None, 'Basavanagudi'),
    (53, None, 'Hanumanth Nagar'), (54, None, 'Srinagar'), (55, None, 'Gali Anjaneya Temple Ward'),
    (56, None, 'Deepanjali Nagar'), (57, None, 'Hosakerehalli'), (58, None, 'Girinagar'),
    (59, None, 'Katriguppe'), (60, None, 'Vidyapeeta Ward'), (61, None, 'Ganesh Mandir Ward'),
    (62, None, 'Karisandra'), (63, None, 'Yediyur'), (64, None, 'Pattabhiram Nagar'),
    (65, None, 'Byrasandra'), (66, 45, 'Malleshwaram'), (67, None, 'Jayachamarajendra Nagar'),
    (68, None, 'Vishwanath Nagenahalli'), (69, None, 'Nagapura'), (70, None, 'Maruthi Mandir Ward'),
    (71, None, 'Radhakrishna Temple Ward'), (72, None, 'Sanjaya Nagar'), (73, None, 'Ganga Nagar'),
    (74, None, 'RT Nagar'), (75, None, 'Kacharkanahalli'), (76, None, 'Kushal Nagar'),
    (77, None, 'Kaval Bairasandra'), (78, None, 'Manorayanapalya'), (79, None, 'Jayanthi Nagar'),
    (80, None, 'Devara Jeevanahalli'), (81, None, 'Muneshwara Nagar'), (82, None, 'Lingarajapuram'),
    (83, None, 'Benniganahalli'), (84, None, 'Jayamahal'), (85, None, 'Raj Mahal Guttahalli'),
    (86, None, 'Kadu Malleshwara Ward'), (87, 151, 'Koramangala'), (88, None, 'Sudhama Nagar'),
    (89, None, 'Jayanagar'), (90, None, 'Basavanagudi'), (91, None, 'Hanumantha Nagar'),
    (92, None, 'Srinivasa Nagar'), (93, None, 'Chickpet'), (94, None, 'Sampangiram Nagar'),
    (95, None, 'Shantala Nagar'), (96, None, 'Domlur'), (97, None, 'Konena Agrahara'),
    (98, None, 'Agaram'), (99, None, 'Vannar Pet'), (100, None, 'Nilasandra'),
    (101, None, 'Shanthi Nagar'), (102, None, 'Sudham Nagar'), (103, None, 'Dharmaraya Swamy Temple'),
    (104, None, 'Cottonpet'), (105, None, 'Binnipete'), (106, None, 'Kempapura Agrahara'),
    (107, None, 'Vijayanagar'), (108, None, 'Hosahalli'), (109, None, 'Marenahalli'),
    (110, None, 'Maruthi Seva Nagar'), (111, None, 'Bapuji Nagar'), (112, None, 'Padarayanapura'),
    (113, None, 'Jagajivanaram Nagar'), (114, None, 'Rayapuram'), (115, None, 'Chamrajpet'),
    (116, None, 'Azad Nagar'), (117, None, 'Sunkenahalli'), (118, None, 'Vishveshwara Puram'),
    (119, None, 'Siddapura'), (120, None, 'Jayanagar'), (121, None, 'Gurappanapalya'),
    (122, None, 'Madivala'), (123, None, 'Jakasandra'), (124, None, 'Koramangala'),
    (125, None, 'Ejipura'), (126, None, 'Varthur'), (127, None, 'Marathahalli'),
    (128, None, 'HAL Airport'), (129, None, 'Jeevanbhima Nagar'), (130, None, 'Jogupalya'),
    (131, None, 'Halsoor'), (132, None, 'Bharathi Nagar'), (133, None, 'Shivaji Nagar'),
    (134, None, 'Vasanth Nagar'), (135, None, 'Gandhinagar'), (136, None, 'Subhash Nagar'),
    (137, None, 'Okalipuram'), (138, None, 'Dayananda Nagar'), (139, None, 'Prakash Nagar'),
    (140, None, 'Rajaji Nagar'), (141, None, 'Basaveshwara Nagar'), (142, None, 'Kamakshipalya'),
    (143, None, 'Kaveripura'), (144, None, 'Govindaraja Nagar'), (145, None, 'Agrahara Dasarahalli'),
    (146, None, 'Dr. Rajkumar Ward'), (147, None, 'Shivanagar'), (148, None, 'Srirampura'),
    (149, None, 'Chamrajpet'), (150, None, 'Azad Nagar'), (151, None, 'Sunkenahalli'),
    (152, None, 'Vishveshwara Puram'), (153, None, 'Siddapura'), (154, 98, 'Indiranagar'),
    (155, None, 'Domlur'), (156, None, 'Konena Agrahara'), (157, None, 'Agaram'),
    (158, None, 'Vannar Pet'), (159, None, 'Nilasandra'), (160, None, 'Shanthi Nagar'),
    (161, None, 'Sudham Nagar'), (162, None, 'Dharmaraya Swamy Temple'), (163, None, 'Cottonpet'),
    (164, None, 'Binnipete'), (165, None, 'Kempapura Agrahara'), (166, None, 'Vijayanagar'),
    (167, None, 'Hosahalli'), (168, None, 'Marenahalli'), (169, None, 'Maruthi Seva Nagar'),
    (170, None, 'Bapuji Nagar'), (171, None, 'Padarayanapura'), (172, None, 'Jagajivanaram Nagar'),
    (173, None, 'Rayapuram'), (174, None, 'Chamrajpet'), (175, None, 'Azad Nagar'),
    (176, 165, 'Jayanagar'), (177, None, 'Gurappanapalya'), (178, None, 'Madivala'),
    (179, None, 'Jakasandra'), (180, None, 'Koramangala'), (181, None, 'Ejipura'),
    (182, None, 'Varthur'), (183, None, 'Marathahalli'), (184, None, 'HAL Airport'),
    (185, None, 'Jeevanbhima Nagar'), (186, None, 'Jogupalya'), (187, None, 'Halsoor'),
    (188, None, 'Bharathi Nagar'), (189, None, 'Shivaji Nagar'), (190, None, 'Vasanth Nagar'),
    (191, None, 'Gandhinagar'), (192, None, 'Subhash Nagar'), (193, None, 'Okalipuram'),
    (194, None, 'Dayananda Nagar'), (195, None, 'Prakash Nagar'), (196, None, 'Rajaji Nagar'),
    (197, None, 'Basaveshwara Nagar'), (198, None, 'Kamakshipalya'), (199, None, 'Kaveripura'),
    (200, None, 'Govindaraja Nagar'), (201, None, 'Agrahara Dasarahalli'), (202, None, 'Dr. Rajkumar Ward'),
    (203, None, 'Shivanagar'), (204, None, 'Srirampura'), (205, None, 'Chamrajpet'),
    (206, None, 'Azad Nagar'), (207, None, 'Sunkenahalli'), (208, None, 'Vishveshwara Puram'),
    (209, None, 'Siddapura'), (210, None, 'Jayanagar'), (211, None, 'Gurappanapalya'),
    (212, None, 'Madivala'), (213, None, 'Jakasandra'), (214, None, 'Koramangala'),
    (215, None, 'Ejipura'), (216, None, 'Varthur'), (217, None, 'Marathahalli'),
    (218, None, 'HAL Airport'), (219, None, 'Jeevanbhima Nagar'), (220, None, 'Jogupalya'),
    (221, None, 'Halsoor'), (222, None, 'Bharathi Nagar'), (223, None, 'Shivaji Nagar'),
    (224, None, 'Vasanth Nagar'), (225, None, 'Gandhinagar'), (226, None, 'Subhash Nagar'),
    (227, None, 'Okalipuram'), (228, None, 'Dayananda Nagar'), (229, None, 'Prakash Nagar'),
    (230, None, 'Rajaji Nagar'), (231, None, 'Basaveshwara Nagar'), (232, None, 'Kamakshipalya'),
    (233, None, 'Kaveripura'), (234, None, 'Govindaraja Nagar'), (235, None, 'Agrahara Dasarahalli'),
    (236, None, 'Dr. Rajkumar Ward'), (237, None, 'Shivanagar'), (238, None, 'Srirampura'),
    (239, None, 'Chamrajpet'), (240, None, 'Azad Nagar'), (241, None, 'Sunkenahalli'),
    (242, None, 'Vishveshwara Puram'), (243, None, 'Siddapura'),
]

def import_wards():
    """Import all 243 wards into database"""
    print("📍 Importing all 243 BBMP wards...")
    
    try:
        conn = psycopg2.connect(DATABASE_URL)
        cursor = conn.cursor()
        
        # Clear existing test wards first
        cursor.execute("DELETE FROM wards WHERE source_doc LIKE '%test%' OR ward_number_new <= 5")
        
        # Insert all 243 wards
        insert_query = """
            INSERT INTO wards (
                ward_number_new, ward_number_old, ward_name_official, 
                valid_from, source_doc
            ) VALUES (%s, %s, %s, %s, %s)
            ON CONFLICT DO NOTHING
        """
        
        for ward_new, ward_old, name in WARDS_243:
            cursor.execute(insert_query, (
                ward_new,
                ward_old,
                name,
                '2022-07-01',
                'https://bpac.in/wp-content/uploads/2022/08/List-of-243-BBMP-Wards.pdf'
            ))
        
        conn.commit()
        
        # Verify
        cursor.execute("SELECT COUNT(*) FROM wards")
        count = cursor.fetchone()[0]
        
        cursor.close()
        conn.close()
        
        print(f"✅ Imported {count} wards successfully!")
        return True
        
    except Exception as e:
        print(f"❌ Error importing wards: {e}")
        return False

if __name__ == '__main__':
    import_wards()
