package org.uednd.chronos;
import android.app.AlarmManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.util.Log;
public class ChronosClassReminderReceiver extends BroadcastReceiver {
 @Override public void onReceive(Context context, Intent intent) {
  String action = intent.getAction();
  if (action == null) return;
  Long generation;
  switch (action) {
   case ChronosClassReminderScheduler.ALARM_ACTION -> generation = intent.getLongExtra("generation", -1);
   case Intent.ACTION_BOOT_COMPLETED, Intent.ACTION_MY_PACKAGE_REPLACED,
        Intent.ACTION_TIME_CHANGED, Intent.ACTION_TIMEZONE_CHANGED,
        AlarmManager.ACTION_SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED -> generation = null;
   default -> { return; }
  }
  try { ChronosClassReminderScheduler.receive(context, generation); }
  catch (Exception error) { Log.e("ChronosReminders", "Could not restore or deliver reminders", error); }
 }
}
