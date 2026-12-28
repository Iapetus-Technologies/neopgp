// SPDX-License-Identifier: GPL-3.0-or-later
package cc.walle.neopgp;

import javacard.framework.APDU;
import javacard.framework.Applet;
import javacard.framework.ISO7816;
import javacard.framework.ISOException;
import javacard.framework.Util;

/** Test-only installer. NeoPGPApplet registers itself and processes every APDU. */
public final class QUnitFixture extends Applet {
    public static void install(byte[] buf, short off, byte len) {
        short aidLength = (short)(buf[off] & 0xFF);
        byte[] params = new byte[(short)(aidLength + 6)];
        short pos = Util.arrayCopyNonAtomic(buf, off, params, (short)0, (short)(aidLength + 1));
        params[pos++] = 1;
        params[pos++] = 0;
        params[pos++] = 2;
        params[pos++] = 0;
        params[pos++] = 9; // JcardsimTestCase uses 0009 (RSA-2048 + P-256)
        NeoPGPApplet.install(params, (short)0, (byte)pos);
    }

    // Only NeoPGPApplet registers. Reject any unexpected command to the installer.
    @Override
    public void process(APDU apdu) {
        ISOException.throwIt(ISO7816.SW_COMMAND_NOT_ALLOWED);
    }
}
