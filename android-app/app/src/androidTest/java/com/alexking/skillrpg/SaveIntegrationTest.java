package com.alexking.skillrpg;

import android.app.Activity;
import android.app.Instrumentation;
import android.content.Intent;
import android.net.Uri;
import android.view.ViewGroup;
import android.webkit.WebView;

import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.espresso.intent.Intents;
import androidx.test.platform.app.InstrumentationRegistry;

import org.junit.Test;
import org.junit.runner.RunWith;

import java.io.File;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

import static androidx.test.espresso.Espresso.onView;
import static androidx.test.espresso.action.ViewActions.click;
import static androidx.test.espresso.assertion.ViewAssertions.matches;
import static androidx.test.espresso.intent.Intents.intending;
import static androidx.test.espresso.intent.Intents.intended;
import static androidx.test.espresso.intent.matcher.IntentMatchers.hasAction;
import static androidx.test.espresso.matcher.ViewMatchers.isDisplayed;
import static androidx.test.espresso.matcher.ViewMatchers.withText;
import static org.junit.Assert.*;

@RunWith(AndroidJUnit4.class)
public class SaveIntegrationTest {
    private String js(ActivityScenario<MainActivity> scenario, String script) throws Exception {
        CountDownLatch done = new CountDownLatch(1);
        AtomicReference<String> value = new AtomicReference<>();
        scenario.onActivity(activity -> {
            ViewGroup content = activity.findViewById(android.R.id.content);
            WebView web = (WebView) content.getChildAt(0);
            web.evaluateJavascript(script, result -> {
                value.set(result);
                done.countDown();
            });
        });
        assertTrue("WebView JS callback timed out", done.await(10, TimeUnit.SECONDS));
        return value.get();
    }

    private void waitFor(ActivityScenario<MainActivity> scenario, String condition) throws Exception {
        long end = System.currentTimeMillis() + 20000;
        while (System.currentTimeMillis() < end) {
            if ("true".equals(js(scenario, condition))) return;
            Thread.sleep(100);
        }
        fail("WebView condition not reached: " + condition);
    }

    @Test
    public void androidBackWarnsAboutUnsavedProgressAndCanCancel() throws Exception {
        try (ActivityScenario<MainActivity> scenario = ActivityScenario.launch(MainActivity.class)) {
            waitFor(scenario, "location.host === 'appassets.androidplatform.net' && document.querySelector('.welcome-panel') !== null");
            js(scenario, "window.skillRpgCanExit = () => false");
            scenario.onActivity(MainActivity::onBackPressed);
            onView(withText("Прогресс может быть не сохранён")).check(matches(isDisplayed()));
            onView(withText("Остаться")).perform(click());
            assertEquals("false", js(scenario, "window.skillRpgCanExit()"));
        }
    }

    @Test
    public void systemDocumentIntentsReadAndWriteJson() throws Exception {
        File file = File.createTempFile("save-integration-", ".json",
                InstrumentationRegistry.getInstrumentation().getTargetContext().getCacheDir());
        String json = "{\"test\":123}";
        Files.write(file.toPath(), json.getBytes(StandardCharsets.UTF_8));

        Intents.init();
        try (ActivityScenario<MainActivity> scenario = ActivityScenario.launch(MainActivity.class)) {
            waitFor(scenario, "location.host === 'appassets.androidplatform.net' && typeof window.skillRpgFiles !== 'undefined'");
            Intent result = new Intent().setData(Uri.fromFile(file));
            intending(hasAction(Intent.ACTION_OPEN_DOCUMENT)).respondWith(
                    new Instrumentation.ActivityResult(Activity.RESULT_OK, result));
            js(scenario, "window.__fileResult = null; window.skillRpgFiles.addEventListener('message', e => window.__fileResult = JSON.parse(e.data)); window.skillRpgFiles.postMessage(JSON.stringify({action:'import'}));");
            waitFor(scenario, "window.__fileResult?.text === '{\"test\":123}'");
            intended(hasAction(Intent.ACTION_OPEN_DOCUMENT));

            intending(hasAction(Intent.ACTION_CREATE_DOCUMENT)).respondWith(
                    new Instrumentation.ActivityResult(Activity.RESULT_OK, result));
            js(scenario, "window.__fileResult = null; window.skillRpgFiles.postMessage(JSON.stringify({action:'export', text:'{\"test\":456}'}));");
            waitFor(scenario, "window.__fileResult?.message === 'Файл сохранён.'");
            intended(hasAction(Intent.ACTION_CREATE_DOCUMENT));
            assertEquals("{\"test\":456}", new String(Files.readAllBytes(file.toPath()), StandardCharsets.UTF_8));
        } finally {
            Intents.release();
            file.delete();
        }
    }
}
