package org.uednd.chronos;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
	@Override
	public void onCreate(Bundle savedInstanceState) {
		registerPlugin(ChronosInstallationPlugin.class);
		registerPlugin(ChronosUpdaterPlugin.class);
		registerPlugin(ChronosWidgetPlugin.class);
		registerPlugin(ChronosClassNotificationsPlugin.class);
		super.onCreate(savedInstanceState);
		EdgeToEdge.enable(this);
		if (bridge != null && bridge.getWebView() != null) {
			bridge.getWebView().setHapticFeedbackEnabled(false);
		}
	}
}
