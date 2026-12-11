package com.turbine.gestor.comun;

import java.math.BigDecimal;
import java.math.RoundingMode;

public final class Dinero {
    private Dinero() {}
    public static BigDecimal r(BigDecimal v) { return v == null ? BigDecimal.ZERO : v.setScale(2, RoundingMode.HALF_UP); }
    public static boolean positivo(BigDecimal v) { return v != null && v.signum() > 0; }
    public static BigDecimal min(BigDecimal a, BigDecimal b) { return a.compareTo(b) <= 0 ? a : b; }
}
