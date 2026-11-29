"""Deterministic offline ground-truth math data generator using mpmath (mp.dps = 30)."""

from __future__ import annotations

import json
import math
from pathlib import Path
import mpmath as mp

mp.mp.dps = 30

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "src" / "data" / "generated"
GENERATOR_NAME = "scripts/generate_math_data.py"
GENERATOR_VERSION = "1.0.0"


def write_json(path: Path, payload: dict) -> None:
    path.write_text(json.dumps(payload, indent=2, sort_keys=False) + "\n", encoding="utf-8")


def generate_zeta_zeros() -> dict:
    zeros = []
    for k in range(1, 201):
        z = mp.zetazero(k)
        zeros.append({
            "k": k,
            "gamma": float(z.imag),
            "gammaStr": mp.nstr(z.imag, 25),
        })
    return {
        "metadata": {
            "generator": GENERATOR_NAME,
            "version": GENERATOR_VERSION,
            "mp_dps": 30,
            "count": len(zeros),
        },
        "zeros": zeros,
    }


def generate_primes_and_von_mangoldt(max_n: int = 10000) -> dict:
    is_prime = [True] * (max_n + 1)
    is_prime[0] = False
    is_prime[1] = False
    for i in range(2, int(math.isqrt(max_n)) + 1):
        if is_prime[i]:
            for j in range(i * i, max_n + 1, i):
                is_prime[j] = False

    primes = [p for p in range(2, max_n + 1) if is_prime[p]]
    von_mangoldt = []
    for p in primes:
        weight = float(mp.log(p))
        power = p
        k = 1
        while power <= max_n:
            von_mangoldt.append({
                "n": power,
                "p": p,
                "k": k,
                "weight": weight,
            })
            power *= p
            k += 1

    von_mangoldt.sort(key=lambda item: item["n"])

    return {
        "metadata": {
            "generator": GENERATOR_NAME,
            "version": GENERATOR_VERSION,
            "mp_dps": 30,
            "maxN": max_n,
            "primeCount": len(primes),
            "primePowerCount": len(von_mangoldt),
        },
        "primes": primes,
        "vonMangoldt": von_mangoldt,
    }


def build_zeta_points(zeros_gamma: list[float]) -> list[tuple[str, mp.mpf, mp.mpf]]:
    pts: list[tuple[str, mp.mpf, mp.mpf]] = []

    # 1. Right half-plane (sigma > 1) - 18 points
    rhp = [
        ("rhp_2", 2, 0), ("rhp_3", 3, 0), ("rhp_4", 4, 0), ("rhp_1.5", 1.5, 0),
        ("rhp_1.1", 1.1, 0), ("rhp_1.01", 1.01, 0), ("rhp_2+5i", 2, 5),
        ("rhp_1.5+20i", 1.5, 20), ("rhp_3+50i", 3, 50), ("rhp_1.05+10i", 1.05, 10),
        ("rhp_1.2-15i", 1.2, -15), ("rhp_2.5+80i", 2.5, 80), ("rhp_1.02+35i", 1.02, 35),
        ("rhp_4-40i", 4, -40), ("rhp_1.75+120i", 1.75, 120), ("rhp_1.005+6i", 1.005, 6),
        ("rhp_2.2+0.5i", 2.2, 0.5), ("rhp_5+10i", 5, 10),
    ]
    for label, s, t in rhp:
        pts.append((label, mp.mpf(str(s)), mp.mpf(str(t))))

    # 2. Critical strip & critical line (0 < sigma < 1) - 52 points
    cs = [
        ("cs_0.5+0i", 0.5, 0), ("cs_0.5+1i", 0.5, 1), ("cs_0.5+5i", 0.5, 5),
        ("cs_0.5+10i", 0.5, 10), ("cs_zero1", 0.5, zeros_gamma[0]),
        ("cs_zero2", 0.5, zeros_gamma[1]), ("cs_zero3", 0.5, zeros_gamma[2]),
        ("cs_zero10", 0.5, zeros_gamma[9]), ("cs_zero25", 0.5, zeros_gamma[24]),
        ("cs_zero50", 0.5, zeros_gamma[49]), ("cs_zero100", 0.5, zeros_gamma[99]),
        ("cs_zero1_conj", 0.5, -zeros_gamma[0]),
        ("cs_0.5+18i", 0.5, 18), ("cs_0.5+30i", 0.5, 30), ("cs_0.5+45i", 0.5, 45),
        ("cs_0.5+60i", 0.5, 60), ("cs_0.5+80i", 0.5, 80), ("cs_0.5+100i", 0.5, 100),
        ("cs_0.5+125i", 0.5, 125), ("cs_0.5+150i", 0.5, 150), ("cs_0.5+200i", 0.5, 200),
        ("cs_0.5+250i", 0.5, 250), ("cs_0.5-30i", 0.5, -30), ("cs_0.5-75i", 0.5, -75),
        ("cs_0.25+0i", 0.25, 0), ("cs_0.25+5i", 0.25, 5), ("cs_0.25+10i", 0.25, 10),
        ("cs_0.25+25i", 0.25, 25), ("cs_0.25+40i", 0.25, 40), ("cs_0.25+80i", 0.25, 80),
        ("cs_0.25+130i", 0.25, 130), ("cs_0.25-20i", 0.25, -20),
        ("cs_0.75+0i", 0.75, 0), ("cs_0.75+5i", 0.75, 5), ("cs_0.75+10i", 0.75, 10),
        ("cs_0.75+25i", 0.75, 25), ("cs_0.75+60i", 0.75, 60), ("cs_0.75+110i", 0.75, 110),
        ("cs_0.75-45i", 0.75, -45), ("cs_0.1+12i", 0.1, 12), ("cs_0.1+25i", 0.1, 25),
        ("cs_0.1+70i", 0.1, 70), ("cs_0.9+12i", 0.9, 12), ("cs_0.9+25i", 0.9, 25),
        ("cs_0.9+70i", 0.9, 70), ("cs_0.05+15i", 0.05, 15), ("cs_0.95+15i", 0.95, 15),
        ("cs_0.33+33i", 0.33, 33), ("cs_0.67+33i", 0.67, 33), ("cs_0.4+90i", 0.4, 90),
        ("cs_0.6+90i", 0.6, 90), ("cs_0.85+160i", 0.85, 160),
    ]
    for label, s, t in cs:
        pts.append((label, mp.mpf(str(s)), mp.mpf(str(t))))

    # 3. Line sigma = 1 & fake-pole cancellation points - 10 points
    two_pi_over_ln2 = 2 * mp.pi / mp.log(2)
    pts.extend([
        ("fake_pole_k1", mp.mpf("1"), two_pi_over_ln2),
        ("fake_pole_k2", mp.mpf("1"), 2 * two_pi_over_ln2),
        ("fake_pole_k-1", mp.mpf("1"), -two_pi_over_ln2),
        ("fake_pole_k3", mp.mpf("1"), 3 * two_pi_over_ln2),
        ("fake_pole_near_k1", mp.mpf("1") + mp.mpf("1e-7"), two_pi_over_ln2),
        ("fake_pole_near_k1_left", mp.mpf("1") - mp.mpf("1e-7"), two_pi_over_ln2),
        ("line1_1+5i", mp.mpf("1"), mp.mpf("5")),
        ("line1_1+14i", mp.mpf("1"), mp.mpf("14")),
        ("line1_1+50i", mp.mpf("1"), mp.mpf("50")),
        ("line1_1-22i", mp.mpf("1"), mp.mpf("-22")),
    ])

    # 4. Left half-plane (sigma <= 0) - 20 points
    lhp = [
        ("lhp_0", 0, 0), ("lhp_-1", -1, 0), ("lhp_-3", -3, 0), ("lhp_-5", -5, 0),
        ("lhp_-7", -7, 0), ("lhp_trivial_-2", -2, 0), ("lhp_trivial_-4", -4, 0),
        ("lhp_trivial_-6", -6, 0), ("lhp_0+10i", 0, 10), ("lhp_0+40i", 0, 40),
        ("lhp_-0.5+10i", -0.5, 10), ("lhp_-0.5+35i", -0.5, 35),
        ("lhp_-1.5+20i", -1.5, 20), ("lhp_-1.5-20i", -1.5, -20),
        ("lhp_-2.5+35i", -2.5, 35), ("lhp_-0.25+60i", -0.25, 60),
        ("lhp_-3.5+15i", -3.5, 15), ("lhp_-2+12i", -2, 12),
        ("lhp_-4.2+55i", -4.2, 55), ("lhp_-0.1+100i", -0.1, 100),
    ]
    for label, s, t in lhp:
        pts.append((label, mp.mpf(str(s)), mp.mpf(str(t))))

    assert len(pts) == 100, f"Expected 100 zeta points, got {len(pts)}"
    return pts


def count_ec_fq(q: int, a: int, b: int) -> int:
    count = 1  # point at infinity
    for x in range(q):
        rhs = (x * x * x + a * x + b) % q
        if rhs == 0:
            count += 1
        elif pow(rhs, (q - 1) // 2, q) == 1:
            count += 2
    return count


def find_non_residue(q: int) -> int:
    for c in range(2, q):
        if pow(c, (q - 1) // 2, q) == q - 1:
            return c
    raise RuntimeError(f"No non-residue for q={q}")


def fq2_mul(x: tuple[int, int], y: tuple[int, int], eta: int, q: int) -> tuple[int, int]:
    return (
        (x[0] * y[0] + x[1] * y[1] * eta) % q,
        (x[0] * y[1] + x[1] * y[0]) % q,
    )


def fq2_add(x: tuple[int, int], y: tuple[int, int], q: int) -> tuple[int, int]:
    return ((x[0] + y[0]) % q, (x[1] + y[1]) % q)


def fq2_pow(base: tuple[int, int], exp: int, eta: int, q: int) -> tuple[int, int]:
    res = (1, 0)
    b = base
    e = exp
    while e > 0:
        if e & 1:
            res = fq2_mul(res, b, eta, q)
        b = fq2_mul(b, b, eta, q)
        e >>= 1
    return res


def count_ec_fq2(q: int, a: int, b: int) -> int:
    eta = find_non_residue(q)
    exp = (q * q - 1) // 2
    count = 1  # point at infinity
    for x0 in range(q):
        for x1 in range(q):
            x = (x0, x1)
            x2 = fq2_mul(x, x, eta, q)
            x3 = fq2_mul(x2, x, eta, q)
            ax = ((a * x0) % q, (a * x1) % q)
            rhs = fq2_add(fq2_add(x3, ax, q), (b % q, 0), q)
            if rhs == (0, 0):
                count += 1
            elif fq2_pow(rhs, exp, eta, q) == (1, 0):
                count += 2
    return count


def generate_verification_fixtures(zeros_gamma: list[float]) -> dict:
    # 1. Zeta fixtures (100)
    zeta_fixtures = []
    for label, sigma, t in build_zeta_points(zeros_gamma):
        s = mp.mpc(sigma, t)
        if label.startswith("fake_pole_k"):
            chi_s = mp.power(2, s) * mp.power(mp.pi, s - 1) * mp.sin(mp.pi * s / 2) * mp.gamma(1 - s)
            val = chi_s * mp.zeta(1 - s)
        else:
            val = mp.zeta(s)
        zeta_fixtures.append({
            "label": label,
            "sigma": float(sigma),
            "t": float(t),
            "re": float(val.real),
            "im": float(val.imag),
        })

    # 2. Gamma fixtures (30)
    gamma_pts = [
        ("g_0.5", 0.5, 0), ("g_1.5", 1.5, 0), ("g_2.5", 2.5, 0), ("g_5", 5, 0),
        ("g_10", 10, 0), ("g_-0.5", -0.5, 0), ("g_-1.5", -1.5, 0), ("g_-2.5", -2.5, 0),
        ("g_-3.5", -3.5, 0), ("g_0.25+0i", 0.25, 0), ("g_0.5+1i", 0.5, 1),
        ("g_0.5+5i", 0.5, 5), ("g_0.5+14i", 0.5, 14), ("g_0.5+25i", 0.5, 25),
        ("g_0.5+50i", 0.5, 50), ("g_0.5+100i", 0.5, 100), ("g_0.25+7i", 0.25, 7),
        ("g_0.25+30i", 0.25, 30), ("g_0.25+80i", 0.25, 80), ("g_0.75+12i", 0.75, 12),
        ("g_1+10i", 1, 10), ("g_2+20i", 2, 20), ("g_-0.25+4i", -0.25, 4),
        ("g_-0.5+15i", -0.5, 15), ("g_-1.5+35i", -1.5, 35), ("g_-2.2+60i", -2.2, 60),
        ("g_0.5-14i", 0.5, -14), ("g_0.5-50i", 0.5, -50), ("g_3.2-18i", 3.2, -18),
        ("g_-0.75-22i", -0.75, -22),
    ]
    assert len(gamma_pts) == 30
    gamma_fixtures = []
    for label, x, y in gamma_pts:
        z = mp.mpc(mp.mpf(str(x)), mp.mpf(str(y)))
        g_val = mp.gamma(z)
        lg_val = mp.loggamma(z)
        gamma_fixtures.append({
            "label": label,
            "re_in": float(x),
            "im_in": float(y),
            "re": float(g_val.real),
            "im": float(g_val.imag),
            "lnRe": float(lg_val.real),
            "lnIm": float(lg_val.imag),
        })

    # 3. Xi fixtures (20)
    xi_pts = [
        (0.5, 0), (0.5, 5), (0.5, 10), (0.5, 14.134725141734694),
        (0.5, 25), (0.5, 40), (0.5, 60), (0.5, 80),
        (0.25, 15), (0.75, 15), (0.2, 22), (0.8, 22),
        (0.1, 35), (0.9, 35), (1.5, 10), (-0.5, 10),
        (2.0, 0), (-1.0, 0), (0.3, -18), (0.7, 18),
    ]
    assert len(xi_pts) == 20
    xi_fixtures = []
    for sig, t in xi_pts:
        s = mp.mpc(mp.mpf(str(sig)), mp.mpf(str(t)))
        if s == 0 or s == 1:
            xi_val = mp.mpc(mp.mpf("0.5"), 0)
        else:
            xi_val = mp.mpf("0.5") * s * (s - 1) * mp.power(mp.pi, -s / 2) * mp.gamma(s / 2) * mp.zeta(s)
        xi_fixtures.append({
            "sigma": float(sig),
            "t": float(t),
            "re": float(xi_val.real),
            "im": float(xi_val.imag),
        })

    # 4. Elliptic curve fixtures (12)
    ec_specs = [
        (5, 1, 1), (5, 1, 2), (5, 4, 1),
        (7, 1, 0), (7, 2, 1), (7, 3, 2),
        (11, 1, 6), (11, 4, 3), (11, 7, 9),
        (13, 1, 1), (13, 5, 7), (13, 8, 2),
    ]
    elliptic_fixtures = []
    for q, a, b in ec_specs:
        disc = (4 * a * a * a + 27 * b * b) % q
        assert disc != 0, f"Singular curve q={q}, a={a}, b={b}"
        c1 = count_ec_fq(q, a, b)
        c2 = count_ec_fq2(q, a, b)
        elliptic_fixtures.append({
            "q": q,
            "a": a,
            "b": b,
            "countFq": c1,
            "countFq2": c2,
            "traceAq": q + 1 - c1,
        })

    return {
        "metadata": {
            "generator": GENERATOR_NAME,
            "version": GENERATOR_VERSION,
            "mp_dps": 30,
            "zetaCount": len(zeta_fixtures),
            "gammaCount": len(gamma_fixtures),
            "xiCount": len(xi_fixtures),
            "ellipticCount": len(elliptic_fixtures),
        },
        "zetaFixtures": zeta_fixtures,
        "gammaFixtures": gamma_fixtures,
        "xiFixtures": xi_fixtures,
        "ellipticFixtures": elliptic_fixtures,
    }


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    gitkeep = OUT_DIR / ".gitkeep"
    if gitkeep.exists():
        gitkeep.unlink()

    zeros_payload = generate_zeta_zeros()
    write_json(OUT_DIR / "zeta_zeros.json", zeros_payload)

    primes_payload = generate_primes_and_von_mangoldt(10000)
    write_json(OUT_DIR / "primes.json", primes_payload)

    gammas = [item["gamma"] for item in zeros_payload["zeros"]]
    fixtures_payload = generate_verification_fixtures(gammas)
    write_json(OUT_DIR / "verification_fixtures.json", fixtures_payload)

    print(
        f"Generated deterministic fixtures in {OUT_DIR}: "
        f"{zeros_payload['metadata']['count']} zeros, "
        f"{primes_payload['metadata']['primeCount']} primes, "
        f"{fixtures_payload['metadata']['zetaCount']} zeta / "
        f"{fixtures_payload['metadata']['gammaCount']} gamma / "
        f"{fixtures_payload['metadata']['xiCount']} xi / "
        f"{fixtures_payload['metadata']['ellipticCount']} elliptic fixtures."
    )


if __name__ == "__main__":
    main()
