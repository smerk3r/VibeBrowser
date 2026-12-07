package ru.vibe.browser

import android.app.Activity
import android.graphics.Color
import android.graphics.Typeface
import android.net.Uri
import android.os.Bundle
import android.os.Build
import android.view.Gravity
import android.view.View
import android.view.inputmethod.EditorInfo
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast

class MainActivity : Activity() {
    private lateinit var web: WebView
    private lateinit var address: EditText
    private lateinit var progress: TextView
    private lateinit var home: View
    private lateinit var page: LinearLayout
    private var tabCount = 1

    private val bg = Color.rgb(12, 9, 25)
    private val panel = Color.rgb(30, 22, 52)
    private val purple = Color.rgb(151, 62, 255)
    private val white = Color.WHITE

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = bg
        window.navigationBarColor = bg
        window.decorView.systemUiVisibility = 0

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(bg)
            setPadding(14, 8, 14, 8)
        }

        val header = LinearLayout(this).apply {
            gravity = Gravity.CENTER_VERTICAL
            orientation = LinearLayout.HORIZONTAL
            setPadding(2, 8, 2, 12)
        }
        val logo = TextView(this).apply {
            text = "◆"
            textSize = 25f
            setTextColor(purple)
            typeface = Typeface.DEFAULT_BOLD
        }
        header.addView(logo)
        header.addView(TextView(this).apply {
            text = " VibeBrowser "
            textSize = 21f
            setTextColor(white)
            typeface = Typeface.create("sans-serif", Typeface.BOLD)
        }, LinearLayout.LayoutParams(0, -2, 1f))
        header.addView(chip("＋") { showHome() })
        header.addView(chip("▢ $tabCount") {
            tabCount++
            Toast.makeText(this, "Вкладок: $tabCount", Toast.LENGTH_SHORT).show()
        })
        root.addView(header)

        val addressRow = LinearLayout(this).apply {
            gravity = Gravity.CENTER_VERTICAL
            orientation = LinearLayout.HORIZONTAL
            setPadding(12, 0, 6, 0)
            background = rounded(panel, 28f)
        }
        address = EditText(this).apply {
            hint = "Поиск или адрес сайта"
            setSingleLine(true)
            textSize = 14f
            setTextColor(white)
            setHintTextColor(Color.LTGRAY)
            setBackgroundColor(Color.TRANSPARENT)
            imeOptions = EditorInfo.IME_ACTION_GO
            setPadding(4, 0, 4, 0)
            setOnEditorActionListener { _, action, _ ->
                if (action == EditorInfo.IME_ACTION_GO || action == EditorInfo.IME_ACTION_DONE) {
                    navigate(); true
                } else false
            }
        }
        addressRow.addView(address, LinearLayout.LayoutParams(0, 50, 1f))
        addressRow.addView(chip("➜") { navigate() })
        root.addView(addressRow)

        progress = TextView(this).apply { setBackgroundColor(purple); visibility = View.GONE }
        root.addView(progress, LinearLayout.LayoutParams(0, 2))

        page = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        home = createHome()
        web = WebView(this).apply {
            setBackgroundColor(Color.WHITE)
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.loadsImagesAutomatically = true
            settings.useWideViewPort = true
            settings.loadWithOverviewMode = true
            settings.javaScriptCanOpenWindowsAutomatically = false
            settings.setSupportMultipleWindows(false)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) settings.safeBrowsingEnabled = true
            webViewClient = object : WebViewClient() {
                override fun onPageStarted(view: WebView?, url: String?, favicon: android.graphics.Bitmap?) {
                    this@MainActivity.progress.visibility = View.VISIBLE
                }
                override fun onPageFinished(view: WebView?, url: String?) {
                    this@MainActivity.progress.visibility = View.GONE
                    if (!url.isNullOrBlank()) address.setText(url)
                }
                override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                    val uri = request?.url ?: return false
                    return if (uri.scheme == "http" || uri.scheme == "https") false else true
                }
            }
            webChromeClient = object : WebChromeClient() {
                override fun onProgressChanged(view: WebView?, newProgress: Int) {
                    this@MainActivity.progress.layoutParams = this@MainActivity.progress.layoutParams.apply { width = (resources.displayMetrics.widthPixels * newProgress / 100) }
                    this@MainActivity.progress.requestLayout()
                    this@MainActivity.progress.visibility = if (newProgress in 1..99) View.VISIBLE else View.GONE
                }
            }
        }
        page.addView(home, LinearLayout.LayoutParams(-1, -1))
        root.addView(page, LinearLayout.LayoutParams(-1, 0, 1f))

        val bottom = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER
            setPadding(0, 8, 0, 4)
        }
        bottom.addView(chip("‹") { if (web.canGoBack()) web.goBack() else showHome() }, weight())
        bottom.addView(chip("›") { if (web.canGoForward()) web.goForward() }, weight())
        bottom.addView(chip("⌂") { showHome() }, weight())
        bottom.addView(chip("↻") { web.reload() }, weight())
        bottom.addView(chip("⋮") { showMenu() }, weight())
        root.addView(bottom)

        setContentView(root)
        showHome()
    }

    private fun weight() = LinearLayout.LayoutParams(0, 48, 1f)

    private fun chip(label: String, action: () -> Unit): TextView =
        TextView(this).apply {
            text = label
            textSize = 19f
            gravity = Gravity.CENTER
            setTextColor(white)
            setPadding(12, 8, 12, 8)
            setOnClickListener { action() }
        }

    private fun createHome(): View {
        val box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setPadding(18, 24, 18, 24)
        }
        box.addView(TextView(this).apply {
            text = "V"
            textSize = 76f
            typeface = Typeface.DEFAULT_BOLD
            setTextColor(purple)
            gravity = Gravity.CENTER
        })
        box.addView(TextView(this).apply {
            text = "VibeBrowser GX"
            textSize = 27f
            typeface = Typeface.create("sans-serif", Typeface.BOLD)
            setTextColor(white)
            gravity = Gravity.CENTER
        })
        box.addView(TextView(this).apply {
            text = "Быстрый. Красивый. Твой."
            textSize = 14f
            setTextColor(Color.rgb(190, 151, 255))
            gravity = Gravity.CENTER
            setPadding(0, 4, 0, 28)
        })
        val search = EditText(this).apply {
            hint = "Искать в Google"
            setSingleLine(true)
            textSize = 15f
            setTextColor(white)
            setHintTextColor(Color.LTGRAY)
            setPadding(18, 4, 18, 4)
            background = rounded(panel, 26f)
            imeOptions = EditorInfo.IME_ACTION_GO
            setOnEditorActionListener { _, _, _ -> address.setText(text); navigate(); true }
        }
        box.addView(search, LinearLayout.LayoutParams(-1, 54))
        val shortcuts = LinearLayout(this).apply {
            gravity = Gravity.CENTER
            setPadding(0, 24, 0, 0)
        }
        listOf("YouTube" to "https://youtube.com", "Discord" to "https://discord.com", "GitHub" to "https://github.com").forEach { (name, url) ->
            shortcuts.addView(chip(name) { load(url) }, LinearLayout.LayoutParams(0, 54, 1f))
        }
        box.addView(shortcuts)
        return box
    }

    private fun rounded(color: Int, radius: Float): android.graphics.drawable.GradientDrawable =
        android.graphics.drawable.GradientDrawable().apply {
            setColor(color)
            cornerRadius = radius
            setStroke(1, Color.rgb(75, 43, 119))
        }

    private fun showHome() {
        page.removeAllViews()
        page.addView(home, LinearLayout.LayoutParams(-1, -1))
        address.setText("")
    }

    private fun load(url: String) {
        page.removeAllViews()
        page.addView(web, LinearLayout.LayoutParams(-1, -1))
        web.loadUrl(url)
    }

    private fun navigate() {
        val raw = address.text.toString().trim()
        if (raw.isEmpty()) return
        val target = when {
            raw.startsWith("https://") || raw.startsWith("http://") -> raw
            raw.contains(".") && !raw.contains(" ") -> "https://$raw"
            else -> "https://www.google.com/search?q=" + Uri.encode(raw)
        }
        load(target)
    }

    private fun showMenu() {
        val items = arrayOf("Новая вкладка", "Домой", "Поделиться страницей", "Настройки")
        android.app.AlertDialog.Builder(this)
            .setTitle("VibeBrowser GX")
            .setItems(items) { _, which ->
                when (which) {
                    0 -> { tabCount++; showHome() }
                    1 -> showHome()
                    2 -> {
                        val send = android.content.Intent(android.content.Intent.ACTION_SEND).apply {
                            type = "text/plain"
                            putExtra(android.content.Intent.EXTRA_TEXT, web.url ?: "")
                        }
                        startActivity(android.content.Intent.createChooser(send, "Поделиться"))
                    }
                    3 -> Toast.makeText(this, "Настройки появятся в следующем обновлении", Toast.LENGTH_SHORT).show()
                }
            }.show()
    }

    @Deprecated("Deprecated in Android")
    override fun onBackPressed() {
        if (::web.isInitialized && web.canGoBack()) web.goBack() else showHome()
    }

    override fun onDestroy() {
        if (::web.isInitialized) web.destroy()
        super.onDestroy()
    }
}
