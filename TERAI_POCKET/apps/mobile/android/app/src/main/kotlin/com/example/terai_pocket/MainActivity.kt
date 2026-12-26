package com.example.terai_pocket

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel

class MainActivity : FlutterActivity() {
    private var recognizer: SpeechRecognizer? = null
    private var pending: MethodChannel.Result? = null
    private var requesting = false

    override fun configureFlutterEngine(engine: FlutterEngine) {
        super.configureFlutterEngine(engine)
        MethodChannel(engine.dartExecutor.binaryMessenger, "terai/dictation")
            .setMethodCallHandler { call, result ->
                when (call.method) {
                    "cancel" -> { finishVoice(); result.success(null) }
                    "stop" -> { recognizer?.stopListening(); result.success(null) }
                    "listen" -> {
                        if (pending != null || requesting) {
                            result.error("busy", null, null)
                        } else {
                            pending = result
                            if (Build.VERSION.SDK_INT < 31 || !SpeechRecognizer.isOnDeviceRecognitionAvailable(this)) {
                                finishVoice("unsupported")
                            } else if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                                requesting = true
                                requestPermissions(arrayOf(Manifest.permission.RECORD_AUDIO), 491)
                            } else listen()
                        }
                    }
                    else -> result.notImplemented()
                }
            }
    }

    override fun onRequestPermissionsResult(code: Int, permissions: Array<out String>, results: IntArray) {
        super.onRequestPermissionsResult(code, permissions, results)
        if (code != 491) return
        requesting = false
        if (pending == null) return
        if (results.firstOrNull() == PackageManager.PERMISSION_GRANTED) listen() else finishVoice("permission")
    }

    private fun finishVoice(error: String? = null, text: String? = null) {
        val result = pending
        pending = null
        val old = recognizer
        recognizer = null
        old?.destroy()
        if (error != null) result?.error(error, null, null) else result?.success(text)
    }

    override fun onStop() {
        finishVoice()
        super.onStop()
    }

    private fun listen() {
        if (Build.VERSION.SDK_INT < 31) return finishVoice("unsupported")
        try {
            val local = SpeechRecognizer.createOnDeviceSpeechRecognizer(this)
            recognizer = local
            local.setRecognitionListener(object : RecognitionListener {
                override fun onResults(results: Bundle) {
                    if (recognizer !== local) return
                    val text = results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()
                    if (text.isNullOrBlank()) finishVoice("retry") else finishVoice(text = text)
                }
                override fun onError(error: Int) {
                    if (recognizer === local) finishVoice(when(error) {
                        9 -> "permission"
                        12, 13 -> "language"
                        else -> "retry"
                    })
                }
                override fun onReadyForSpeech(params: Bundle?) {}
                override fun onBeginningOfSpeech() {}
                override fun onEndOfSpeech() {}
                override fun onRmsChanged(rms: Float) {}
                override fun onBufferReceived(buffer: ByteArray?) {}
                override fun onPartialResults(results: Bundle?) {}
                override fun onEvent(type: Int, params: Bundle?) {}
            })
            local.startListening(Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                putExtra(RecognizerIntent.EXTRA_LANGUAGE, "id-ID")
                putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true)
            })
        } catch (_: Exception) { finishVoice("unsupported") }
    }
}
