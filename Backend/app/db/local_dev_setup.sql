-- ============================================================
-- LOCAL DEV SETUP — Dummy Users for Gold Loan Portal
-- Run this ONLY on your local Oracle DB
-- NOT needed on server (server uses LDAP + MSSQL)
-- ============================================================

-- 1. Create sequence
CREATE SEQUENCE local_user_seq START WITH 1 INCREMENT BY 1 NOCACHE;

-- 2. Create table
CREATE TABLE local_users (
    "EmployeeId"     NUMBER PRIMARY KEY,
    "Name"           VARCHAR2(200),
    "Branch_Name"    VARCHAR2(200),
    "LocationType"   VARCHAR2(50),
    "Locationid"     NUMBER,
    "RegionId"       NUMBER,
    "Region_Name"    VARCHAR2(200),
    "ZoneId"         NUMBER,
    "Zone_Name"      VARCHAR2(200),
    email_addr       VARCHAR2(100),
    phone            VARCHAR2(20),
    "deptDescription" VARCHAR2(200),
    "Designation"    VARCHAR2(100),
    "GRADE"          VARCHAR2(20),
    "Active"         VARCHAR2(1) DEFAULT 'Y',
    password         VARCHAR2(200)
);

-- ============================================================
-- 3. INSERT DUMMY USERS
-- Password for all: "test123"
-- Login with EmployeeId (e.g., 10001) + password "test123"
-- ============================================================

-- MAKER (Branch Level, Scale I-III)
INSERT INTO local_users ("EmployeeId", "Name", "Branch_Name", "LocationType", "Locationid", "RegionId", "Region_Name", "ZoneId", "Zone_Name", email_addr, phone, "deptDescription", "Designation", "GRADE", "Active", password)
VALUES (10001, 'Rajesh Kumar (Maker)', 'Bhopal Main Branch', 'BO', 1001, 201, 'Bhopal Region', 101, 'MP Zone', 'maker@cbi.co.in', '9876543210', 'Advances', 'Officer', 'SC1', 'Y', 'test123');

-- CHECKER (RO Level, Scale IV+)
INSERT INTO local_users ("EmployeeId", "Name", "Branch_Name", "LocationType", "Locationid", "RegionId", "Region_Name", "ZoneId", "Zone_Name", email_addr, phone, "deptDescription", "Designation", "GRADE", "Active", password)
VALUES (10002, 'Sunita Sharma (Checker)', 'Regional Office Bhopal', 'RO', 1001, 201, 'Bhopal Region', 101, 'MP Zone', 'checker@cbi.co.in', '9876543211', 'Recovery', 'Chief Manager', 'SC4', 'Y', 'test123');

-- ADMIN (RO Level Admin)
INSERT INTO local_users ("EmployeeId", "Name", "Branch_Name", "LocationType", "Locationid", "RegionId", "Region_Name", "ZoneId", "Zone_Name", email_addr, phone, "deptDescription", "Designation", "GRADE", "Active", password)
VALUES (10003, 'Pradeep Singh (Admin)', 'Regional Office Bhopal', 'RO', 1001, 201, 'Bhopal Region', 101, 'MP Zone', 'admin@cbi.co.in', '9876543212', 'Recovery', 'AGM', 'SC5', 'Y', 'test123');

-- CO (Central Office — Monitoring)
INSERT INTO local_users ("EmployeeId", "Name", "Branch_Name", "LocationType", "Locationid", "RegionId", "Region_Name", "ZoneId", "Zone_Name", email_addr, phone, "deptDescription", "Designation", "GRADE", "Active", password)
VALUES (10004, 'Amit Verma (CO)', 'Central Office Mumbai', 'DO', 9999, 999, 'Head Office', 100, 'Central Zone', 'co@cbi.co.in', '9876543213', 'Recovery Division', 'DGM', 'SC6', 'Y', 'test123');

COMMIT;


-- ============================================================
-- 4. INSERT ROLE MAPPINGS for dummy users (in existing user_role_mapping table)
-- ============================================================

-- Create the sequence just in case it doesn't exist
BEGIN
  EXECUTE IMMEDIATE 'CREATE SEQUENCE user_role_mapping_seq START WITH 1 INCREMENT BY 1 NOCACHE';
EXCEPTION
  WHEN OTHERS THEN
    IF SQLCODE != -955 THEN
      RAISE;
    END IF;
END;
/

-- Maker role for employee 10001
INSERT INTO user_role_mapping (mapping_id, role, employee_id, priority, is_active, created_at, created_by_employee_id)
VALUES (user_role_mapping_seq.NEXTVAL, 'MAKER', 10001, 1, 'Y', SYSDATE, 10003);

-- Checker role for employee 10002
INSERT INTO user_role_mapping (mapping_id, role, employee_id, priority, is_active, created_at, created_by_employee_id)
VALUES (user_role_mapping_seq.NEXTVAL, 'CHECKER', 10002, 1, 'Y', SYSDATE, 10003);

-- Admin role for employee 10003
INSERT INTO user_role_mapping (mapping_id, role, employee_id, priority, is_active, created_at, created_by_employee_id)
VALUES (user_role_mapping_seq.NEXTVAL, 'ADMIN', 10003, 1, 'Y', SYSDATE, 10003);

-- CO role for employee 10004
INSERT INTO user_role_mapping (mapping_id, role, employee_id, priority, is_active, created_at, created_by_employee_id)
VALUES (user_role_mapping_seq.NEXTVAL, 'CO', 10004, 1, 'Y', SYSDATE, 10003);

COMMIT;

-- ============================================================
-- QUICK TEST:
-- Login as Maker:   username = 10001, password = test123
-- Login as Checker:  username = 10002, password = test123
-- Login as Admin:    username = 10003, password = test123
-- Login as CO:       username = 10004, password = test123
-- ============================================================
