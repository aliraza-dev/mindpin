package expo.modules.shareinbox

import android.content.Intent
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

// Shared text is read up to this length; the rest is dropped (design.md: treat everything
// from outside the app as untrusted).
private const val MAX_TEXT = 4000

/**
 * Hands the app the text another app shared into MindPin (R1.1). The text is held in memory
 * only until the app takes it, and is never logged. The event that announces a share carries
 * nothing: the app asks for the text itself.
 */
class ShareInboxModule : Module() {
  // A share that arrived while the app was already open.
  private var pending: Map<String, String?>? = null

  override fun definition() = ModuleDefinition {
    Name("ShareInbox")

    Events("onShare")

    // The share waiting to be saved, or null. Each share is handed over once.
    Function("takeShare") {
      val held = pending ?: read(appContext.currentActivity?.intent)
      pending = null
      return@Function held
    }

    // Puts MindPin behind the app the share came from (R1.3).
    Function("returnToSender") {
      return@Function appContext.currentActivity?.moveTaskToBack(true) ?: false
    }

    OnNewIntent { intent ->
      val share = read(intent)
      if (share != null) {
        pending = share
        sendEvent("onShare", mapOf<String, Any?>())
      }
    }
  }

  // Only plain text sent with the share menu is taken. The text is removed from the intent
  // once read, so the same share is not offered again.
  private fun read(intent: Intent?): Map<String, String?>? {
    if (intent == null || intent.action != Intent.ACTION_SEND) return null
    if (intent.type?.startsWith("text/") != true) return null
    val text = intent.getStringExtra(Intent.EXTRA_TEXT)?.take(MAX_TEXT)
    intent.removeExtra(Intent.EXTRA_TEXT)
    if (text.isNullOrBlank()) return null
    // The package name of the app that shared, when Android tells us.
    val sender = appContext.currentActivity?.referrer?.host
    return mapOf("text" to text, "sourceApp" to sender)
  }
}
