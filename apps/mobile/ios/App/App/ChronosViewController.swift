import Capacitor

final class ChronosViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(ChronosInstallationPlugin())
        bridge?.registerPluginInstance(ChronosIosPackagePlugin())
        bridge?.registerPluginInstance(ChronosHttpCookiePlugin())
    }
}
