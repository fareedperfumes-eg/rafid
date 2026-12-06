# -*- coding: utf-8 -*-
A = 1200.0        # km2
P_mm = 85.0
ET_mm = 68.0
dS_mm = -3.0
Q_mm = P_mm - ET_mm - dS_mm
Q_m3 = Q_mm/1000.0 * A*1e6
Q_MCM = Q_m3/1e6
sec_year = 86400*365
Q_cms = Q_m3/sec_year
Cr = Q_mm/P_mm
V_res = 150.0     # MCM
T_res = V_res/Q_MCM
print("Q_mm",Q_mm,"Q_MCM",round(Q_MCM,2),"Q_cms",round(Q_cms,3),"Cr",round(Cr,3),"T_res",round(T_res,2))
print("check mm->MCM: 1 mm on 1200 km2 =", round(1/1000*1e-6*1e9/1e6,2),"MCM")
print("3.5 cms annual =", round(3.5*sec_year/1e6,2),"MCM; over 1000 km2 =", round(3.5*sec_year/1e6/1000*1000/1000*1000/1000,1))
print("depth over 1000km2 mm:", round(3.5*sec_year/1e9*1000,1))
