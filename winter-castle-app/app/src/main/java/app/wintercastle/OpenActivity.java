package app.wintercastle;

import android.app.Activity;
import android.app.NotificationManager;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.AlarmClock;
import android.provider.ContactsContract;
import android.provider.Settings;
import android.widget.Toast;

import java.util.ArrayList;
import java.util.List;

/** Invisible. Opens the screen a widget button stands for, trying each option until one works. */
public class OpenActivity extends Activity {
    static final String AIRPLANE = "airplane", BLUETOOTH = "bluetooth", DATA = "data", FAMILY = "family",
            ALARM = "alarm", CALCULATOR = "calculator", SILENT = "silent";

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        String what = String.valueOf(getIntent().getAction());
        if (what.equals(SILENT)) toggleSilent();
        else openFirst(choices(what));
        finish();
    }

    static List<Intent> choices(String what) {
        List<Intent> l = new ArrayList<>();
        switch (what) {
            case AIRPLANE:
                l.add(new Intent(Settings.ACTION_AIRPLANE_MODE_SETTINGS));
                l.add(new Intent(Settings.ACTION_WIRELESS_SETTINGS));
                break;
            case BLUETOOTH:
                l.add(new Intent(Settings.ACTION_BLUETOOTH_SETTINGS));
                break;
            case DATA:
                if (Build.VERSION.SDK_INT >= 29) l.add(new Intent(Settings.Panel.ACTION_INTERNET_CONNECTIVITY));
                l.add(new Intent(Settings.ACTION_DATA_ROAMING_SETTINGS));
                l.add(new Intent(Settings.ACTION_WIRELESS_SETTINGS));
                break;
            case FAMILY:
                l.add(new Intent("com.android.contacts.action.LIST_STARRED"));
                l.add(new Intent(Intent.ACTION_VIEW, ContactsContract.Contacts.CONTENT_URI));
                l.add(Intent.makeMainSelectorActivity(Intent.ACTION_MAIN, Intent.CATEGORY_APP_CONTACTS));
                break;
            case ALARM:
                l.add(new Intent(AlarmClock.ACTION_SHOW_ALARMS));
                break;
            case CALCULATOR:
                l.add(Intent.makeMainSelectorActivity(Intent.ACTION_MAIN, Intent.CATEGORY_APP_CALCULATOR));
                for (String p : new String[]{"com.google.android.calculator", "com.miui.calculator",
                        "com.sec.android.app.popupcalculator", "com.android.calculator2", "com.coloros.calculator"})
                    l.add(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER).setPackage(p));
                break;
            default:
        }
        return l;
    }

    private void openFirst(List<Intent> choices) {
        for (Intent i : choices) {
            try {
                startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
                return;
            } catch (ActivityNotFoundException | SecurityException tryNext) {
                // This phone doesn't have that screen, or keeps it private.
            }
        }
        Toast.makeText(this, R.string.cant_open, Toast.LENGTH_SHORT).show();
    }

    private void toggleSilent() {
        if (!getSystemService(NotificationManager.class).isNotificationPolicyAccessGranted()) {
            Toast.makeText(this, R.string.allow_silent, Toast.LENGTH_LONG).show();
            openFirst(silentAccess(getPackageName()));
            return;
        }
        AudioManager a = getSystemService(AudioManager.class);
        a.setRingerMode(a.getRingerMode() == AudioManager.RINGER_MODE_SILENT
                ? AudioManager.RINGER_MODE_NORMAL : AudioManager.RINGER_MODE_SILENT);
        CastleWidget.refreshAll(this);
    }

    static List<Intent> silentAccess(String pkg) {
        List<Intent> l = new ArrayList<>();
        l.add(new Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS));
        l.add(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + pkg)));
        return l;
    }
}
