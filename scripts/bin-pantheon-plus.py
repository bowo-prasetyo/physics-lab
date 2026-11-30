"""Bin the Pantheon+ supernovae by redshift for src/physics/supernovae.ts.

Usage: python3 scripts/bin-pantheon-plus.py Pantheon+SH0ES.dat

The input is the distance table from the Pantheon+ data release
(github.com/PantheonPlusSH0ES/DataRelease, Pantheon+_Data/4_DISTANCES_AND_COVAR).
It keeps supernovae with zHD >= 0.01 that are not Cepheid calibrators, and prints
each bin's count, inverse-variance-weighted mean redshift and distance modulus
(MU_SH0ES), and the uncertainty of that mean from the diagonal errors.
"""
import sys, math
rows=[l.split() for l in open(sys.argv[1])]
h=rows[0]; ix={k:i for i,k in enumerate(h)}
data=[]
for r in rows[1:]:
    z=float(r[ix['zHD']]); mu=float(r[ix['MU_SH0ES']]); e=float(r[ix['MU_SH0ES_ERR_DIAG']]); cal=int(r[ix['IS_CALIBRATOR']])
    if z>=0.01 and cal==0: data.append((z,mu,e))
print(len(data), min(d[0] for d in data), max(d[0] for d in data))
edges=[0.01,0.02,0.035,0.06,0.1,0.15,0.22,0.3,0.4,0.55,0.75,1.0,2.3]
out=[]
for a,b in zip(edges,edges[1:]):
    s=[d for d in data if a<=d[0]<b]
    w=[1/d[2]**2 for d in s]; W=sum(w)
    z=sum(wi*d[0] for wi,d in zip(w,s))/W; mu=sum(wi*d[1] for wi,d in zip(w,s))/W
    out.append((len(s),z,mu,1/math.sqrt(W)))
for o in out: print("%4d %.4f %.4f %.4f"%o)
