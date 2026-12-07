package ru.vibe.browser

import android.app.Activity
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.view.inputmethod.EditorInfo
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast

class MainActivity : Activity() {
    private lateinit var web: WebView
    private lateinit var address: EditText
    private lateinit var progress: View
    private lateinit var page: LinearLayout
    private lateinit var home: View
    private var tabCount = 1

    private val bg = Color.rgb(9, 11, 20)
    private val panel = Color.rgb(26, 30, 48)
    private val panel2 = Color.rgb(35, 40, 61)
    private val accent = Color.rgb(255, 49, 87)
    private val pink = Color.rgb(255, 150, 169)
    private val white = Color.rgb(244, 245, 255)
    private val muted = Color.rgb(146, 153, 181)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = bg
        window.navigationBarColor = bg
        window.decorView.systemUiVisibility = 0

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(bg)
            setPadding(dp(16), dp(8), dp(16), dp(6))
        }

        val header = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(2), dp(8), dp(2), dp(14))
        }
        val mark = TextView(this).apply {
            text = "V"
            textSize = 25f
            gravity = Gravity.CENTER
            setTextColor(Color.WHITE)
            typeface = Typeface.DEFAULT_BOLD
            background = GradientDrawable().apply {
                setColor(accent)
                cornerRadius = dp(12).toFloat()
            }
        }
        header.addView(mark, LinearLayout.LayoutParams(dp(42), dp(42)))
        val brand = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(10), 0, 0, 0)
        }
        brand.addView(label("VibeBrowser GX", 18f, white, true))
        brand.addView(label("ТВОЙ ИНТЕРНЕТ. ТВОЙ РИТМ.", 9f, muted, true))
        header.addView(brand, LinearLayout.LayoutParams(0, -2, 1f))
        header.addView(pill("＋") { showHome() })
        header.addView(pill("ВКЛАДКИ  $tabCount") {
            Toast.makeText(this, "Открыто вкладок: $tabCount", Toast.LENGTH_SHORT).show()
        })
        root.addView(header)

        val addressRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(14), 0, dp(7), 0)
            background = rounded(panel, 22f, Color.rgb(53, 58, 82))
        }
        address = EditText(this).apply {
            hint = "Поиск или адрес сайта"
            setSingleLine(true)
            textSize = 14f
            setTextColor(white)
            setHintTextColor(muted)
            setBackgroundColor(Color.TRANSPARENT)
            imeOptions = EditorInfo.IME_ACTION_GO
            inputType = android.text.InputType.TYPE_CLASS_TEXT or android.text.InputType.TYPE_TEXT_VARIATION_URI
            setPadding(dp(2), 0, dp(4), 0)
            setOnEditorActionListener { _, action, _ ->
                if (action == EditorInfo.IME_ACTION_GO || action == EditorInfo.IME_ACTION_DONE) {
                    navigate()
                    true
                } else false
            }
        }
        addressRow.addView(address, LinearLayout.LayoutParams(0, dp(50), 1f))
        addressRow.addView(pill("GO") { navigate() })
        root.addView(addressRow)

        progress = View(this).apply { setBackgroundColor(accent); visibility = View.GONE }
        root.addView(progress, LinearLayout.LayoutParams(0, dp(2)))

        page = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        home = createHome()
        web = WebView(this).apply {
            setBackgroundColor(bg)
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.loadsImagesAutomatically = true
            settings.useWideViewPort = true
            settings.loadWithOverviewMode = true
            settings.javaScriptCanOpenWindowsAutomatically = false
            settings.setSupportMultipleWindows(false)
            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
                settings.safeBrowsingEnabled = true
            }
            webViewClient = object : WebViewClient() {
                override fun onPageStarted(view: WebView?, url: String?, favicon: android.graphics.Bitmap?) {
                    progress.visibility = View.VISIBLE
                }
                override fun onPageFinished(view: WebView?, url: String?) {
                    progress.visibility = View.GONE
                    if (!url.isNullOrBlank()) address.setText(url)
                }
                override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                    val uri = request?.url ?: return false
                    return uri.scheme != "http" && uri.scheme != "https"
                }
            }
            webChromeClient = object : WebChromeClient() {
                override fun onProgressChanged(view: WebView?, newProgress: Int) {
                    val width = (resources.displayMetrics.widthPixels * newProgress / 100).coerceAtLeast(0)
                    progress.layoutParams = progress.layoutParams.apply { this.width = width }
                    progress.requestLayout()
                    progress.visibility = if (newProgress in 1..99) View.VISIBLE else View.GONE
                }
            }
        }
        page.addView(home, LinearLayout.LayoutParams(-1, -1))
        root.addView(page, LinearLayout.LayoutParams(-1, 0, 1f))

        val bottom = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER
            setPadding(0, dp(8), 0, dp(3))
        }
        bottom.addView(navButton("НАЗАД") { if (web.canGoBack()) web.goBack() else showHome() }, navWeight())
        bottom.addView(navButton("ВПЕРЁД") { if (web.canGoForward()) web.goForward() }, navWeight())
        bottom.addView(navButton("ДОМОЙ") { showHome() }, navWeight())
        bottom.addView(navButton("ОБНОВИТЬ") { web.reload() }, navWeight())
        bottom.addView(navButton("МЕНЮ") { showMenu() }, navWeight())
        root.addView(bottom)

        setContentView(root)
        showHome()
    }

    private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()

    private fun label(textValue: String, size: Float, color: Int, bold: Boolean = false) =
        TextView(this).apply {
            text = textValue
            textSize = size
            setTextColor(color)
            if (bold) typeface = Typeface.DEFAULT_BOLD
        }

    private fun rounded(color: Int, radius: Float, stroke: Int = Color.TRANSPARENT) =
        GradientDrawable().apply {
            setColor(color)
            cornerRadius = dp(radius.toInt()).toFloat()
            if (stroke != Color.TRANSPARENT) setStroke(dp(1), stroke)
        }

    private fun pill(textValue: String, action: () -> Unit): TextView =
        TextView(this).apply {
            text = textValue
            textSize = 11f
            gravity = Gravity.CENTER
            typeface = Typeface.DEFAULT_BOLD
            setTextColor(white)
            setPadding(dp(12), dp(10), dp(12), dp(10))
            background = rounded(panel2, 16f)
            setOnClickListener { action() }
        }

    private fun navWeight() = LinearLayout.LayoutParams(0, dp(46), 1f)

    private fun navButton(title: String, action: () -> Unit): TextView =
        TextView(this).apply {
            text = title
            textSize = 9f
            gravity = Gravity.CENTER
            typeface = Typeface.DEFAULT_BOLD
            setTextColor(muted)
            setPadding(dp(2), dp(6), dp(2), dp(6))
            setOnClickListener { action() }
        }

    private fun createHome(): View {
        val scroll = ScrollView(this).apply { isFillViewport = true }
        val box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_HORIZONTAL
            setPadding(dp(18), dp(38), dp(18), dp(24))
        }

        val logo = TextView(this).apply {
            text = "V"
            textSize = 54f
            gravity = Gravity.CENTER
            typeface = Typeface.DEFAULT_BOLD
            setTextColor(Color.WHITE)
            background = GradientDrawable(
                GradientDrawable.Orientation.TL_BR,
                intArrayOf(accent, Color.rgb(255, 107, 133))
            ).apply { cornerRadius = dp(25).toFloat() }
        }
        box.addView(logo, LinearLayout.LayoutParams(dp(88), dp(88)))

        box.addView(TextView(this).apply {
            text = "VibeBrowser GX"
            textSize = 28f
            typeface = Typeface.create("sans-serif", Typeface.BOLD)
            setTextColor(white)
            gravity = Gravity.CENTER
            setPadding(0, dp(18), 0, dp(4))
        })
        box.addView(TextView(this).apply {
            text = "ТВОЙ ИНТЕРНЕТ. ТВОЙ РИТМ."
            textSize = 11f
            letterSpacing = 0.12f
            typeface = Typeface.DEFAULT_BOLD
            setTextColor(pink)
            gravity = Gravity.CENTER
            setPadding(0, 0, 0, dp(30))
        })

        val searchBox = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(15), 0, dp(8), 0)
            background = rounded(panel, 20f, Color.rgb(53, 58, 82))
        }
        val search = EditText(this).apply {
            hint = "Искать в Google"
            setSingleLine(true)
            textSize = 14f
            setTextColor(white)
            setHintTextColor(muted)
            setBackgroundColor(Color.TRANSPARENT)
            imeOptions = EditorInfo.IME_ACTION_GO
            setPadding(dp(2), 0, dp(4), 0)
            setOnEditorActionListener { _, _, _ ->
                address.setText(text)
                navigate()
                true
            }
        }
        searchBox.addView(search, LinearLayout.LayoutParams(0, dp(54), 1f))
        searchBox.addView(pill("ПОИСК") {
            address.setText(search.text)
            navigate()
        })
        box.addView(searchBox, LinearLayout.LayoutParams(-1, -2))

        box.addView(TextView(this).apply {
            text = "БЫСТРЫЙ ДОСТУП"
            textSize = 10f
            typeface = Typeface.DEFAULT_BOLD
            setTextColor(muted)
            letterSpacing = 0.12f
            setPadding(dp(2), dp(30), 0, dp(12))
        })

        val sites = listOf(
            "YouTube" to "https://youtube.com",
            "Discord" to "https://discord.com",
            "GitHub" to "https://github.com"
        )
        sites.forEach { (name, url) ->
            val card = TextView(this).apply {
                text = "$name   ›"
                textSize = 14f
                typeface = Typeface.DEFAULT_BOLD
                setTextColor(white)
                gravity = Gravity.CENTER_VERTICAL
                setPadding(dp(18), 0, dp(18), 0)
                background = rounded(panel, 16f)
                setOnClickListener { load(url) }
            }
            val lp = LinearLayout.LayoutParams(-1, dp(54))
            lp.bottomMargin = dp(9)
            box.addView(card, lp)
        }

        box.addView(TextView(this).apply {
            text = "VIBEBROWSER GX  •  ANDROID"
            textSize = 9f
            letterSpacing = 0.12f
            setTextColor(muted)
            gravity = Gravity.CENTER
            setPadding(0, dp(22), 0, 0)
        })
        scroll.addView(box)
        return scroll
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
                        val send = Intent(Intent.ACTION_SEND).apply {
                            type = "text/plain"
                            putExtra(Intent.EXTRA_TEXT, web.url ?: "")
                        }
                        startActivity(Intent.createChooser(send, "Поделиться"))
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