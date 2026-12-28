# NeoPGP for Java Card Workbench

This project ports [Michael Walle’s NeoPGP](https://github.com/mwalle/neopgp) to **Applet Workbench Pro**. You can compile the Java Card applet, install it on a simulated card, and run all 45 tests in a browser using JCardRuntime and QUnit.

NeoPGP implements the [OpenPGP Card 3.4.1 specification](https://gnupg.org/ftp/specs/OpenPGP-smart-card-application-3.4.1.pdf). Its design emphasizes low RAM use and predictable memory consumption. The applet allocates resources at installation so that processing commands does not depend on a card’s garbage collector.

## Project history

The first commit of this port starts a new development history. Michael Walle and the upstream contributors wrote the original applet and JUnit tests. The Workbench port adds the project manifest, a test installer, and a JavaScript test suite adapted from those JUnit tests.

- [Original GitHub repository](https://github.com/mwalle/neopgp) · [Michael Walle](https://github.com/mwalle)
- [Upstream revision used for comparison](https://github.com/mwalle/neopgp/tree/7e096d82d95e8a564bc0d8fd2687a6ebd08990f9) · [Original JUnit suite](https://github.com/mwalle/neopgp/tree/7e096d82d95e8a564bc0d8fd2687a6ebd08990f9/test/cc/walle/neopgp)
- [Original README preserved in this project](OLD_README.md) · [Upstream README on GitHub](https://github.com/mwalle/neopgp/blob/main/README.md)

## Run the project

1. Open **Applet Workbench Pro**. Use **Open folder** to select the directory containing [javacard.workspace.json](javacard.workspace.json), or use **Import .zip** with the manifest at the archive root.
2. Select **Live WASM** and **JCardRuntime**. Wait for the Java 17 runtime to finish loading. The Fast Mock simulator cannot execute NeoPGP’s Java code.
3. Click **Build & Run**. Check the console for confirmation that the applet was installed and selected.
4. Open **Script Runner → QUnit** and click **Run all tests**. Open **Test Results** to inspect individual assertions or use **JSON report** to save the results.

**Verified baseline** — JCardRuntime with QUnit 2.24.1 completed 45 tests across nine files, with 102 assertions passed, zero failures, and zero skips.

RSA key generation can take tens of seconds in the browser. A slow-command warning can appear while the card is still working. For a closer look, set a Java breakpoint and use **Debug Card**. Ordinary test runs skip source recording and breakpoints.

> **Test data only.** The suite contains known PINs and private key test vectors. Each test reinstalls the applet and discards the previous simulated card state. Use a dedicated test workspace.

## How the port works

| Component | Role |
| --- | --- |
| [Workspace manifest](javacard.workspace.json) | Selects the test installer, Java 17, and applet AID `D2760001240103040010000000000000`. |
| [QUnitFixture.java](src/cc/walle/neopgp/QUnitFixture.java) | Recreates the installation data supplied by the original JUnit setup. |
| [NeoPGPApplet.java](src/cc/walle/neopgp/NeoPGPApplet.java) | Registers the OpenPGP applet and handles APDU commands. |
| [junit-helpers.js](tests/junit-helpers.js) | Reinstalls and selects the applet before each case, sends APDUs, and checks status words and response data. |
| [QUnit suites](tests/) | Cover PIN changes and verification, key generation and import, challenges, reading and writing data objects, deciphering, and signing. |

### Why the manifest selects QUnitFixture

The original JUnit setup passes two installation bytes, `00 09`. The key mask combines RSA-2048 (`0001`) and NIST P-256 (`0008`). The fixture passes those bytes to `NeoPGPApplet.install()`, and NeoPGP registers itself to receive commands.

Installing NeoPGP directly without parameters selects P-256 alone. That changes the behavior of tests that expect RSA, including the signature test. Keep the fixture selected when reproducing the JUnit suite.

### Installation options and compatibility

NeoPGP accepts a two-byte key mask followed by an optional two-byte configuration mask. The key mask selects which algorithms receive resources at installation. The configuration mask controls key-generation transactions and key derivation function (KDF) behavior. See the [original parameter table](OLD_README.md#configuration-parameters) for individual bits and the [upstream card notes](OLD_README.md#working-cards) for historical hardware results.

**Known source difference.** In this copy of [NeoPGPApplet.java](src/cc/walle/neopgp/NeoPGPApplet.java), the call that starts a transaction after key generation when `CFG_NO_KEYGEN_TRANSACTION` is enabled is commented out. The subsequent commit remains. The Workbench fixture leaves this flag off. Review [the upstream implementation](https://github.com/mwalle/neopgp/blob/7e096d82d95e8a564bc0d8fd2687a6ebd08990f9/src/cc/walle/neopgp/NeoPGPApplet.java#L1248-L1266) before using that option.

## Applet features and scope

NeoPGP supports on-card key generation, key import, algorithm selection, RSA and elliptic-curve keys, KDF support, GET CHALLENGE, and private data objects. The original README lists AES encryption and decryption, PIN verification for every signature, cardholder certificates (`7F21`), and SmartPGP secure messaging as unfinished.

The Workbench build runs compiled Java classes in a simulator. The test results cover that environment only. For a physical card, start with the [upstream build instructions](OLD_README.md#build-it-yourself) and [Ant build file](https://github.com/mwalle/neopgp/blob/main/build.xml). The test installer is specific to this workspace. A hardware build should use `NeoPGPApplet` as its entry point.

## License

NeoPGP and this port are licensed under the **GNU General Public License, version 3 or later**. See [COPYING](COPYING) for the license and the [original README](OLD_README.md#prior-work) for acknowledgments and prior work.
