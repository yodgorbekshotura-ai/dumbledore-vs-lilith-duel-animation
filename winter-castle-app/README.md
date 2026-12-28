# Magic Castle

Android widget and live wallpaper. Android 8 and up, no internet permission.

Build with JDK 17+, Gradle 8.9+ and the Android 35 SDK:

    gradle testDebugUnitTest assembleRelease

A signed build needs `release.jks` and `keystore.properties` (storeFile, storePassword, keyAlias),
which are kept out of git. A build signed with a different key won't install over an older one:
uninstall that first.
