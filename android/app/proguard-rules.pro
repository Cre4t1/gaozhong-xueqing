# Preserve Capacitor custom native plugins and methods for R8/ProGuard release builds
-keep class com.gaozhong.xueqing.MainActivity { *; }
-keep class com.gaozhong.xueqing.NativePrintPlugin { public *; }
-keep class com.gaozhong.xueqing.ShareFilePlugin { public *; }

-keep @com.getcapacitor.annotation.CapacitorPlugin class * {
    *;
}
-keepclassmembers class * {
    @com.getcapacitor.PluginMethod <methods>;
}
-keepattributes *Annotation*
