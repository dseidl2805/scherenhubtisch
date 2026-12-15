# Team-Synchronisierung – Einrichtung

Das Projektportal läuft auf GitHub Pages. Der lokale Modus ist weiterhin verfügbar. Der Teammodus benötigt ein Supabase-Projekt.

1. Supabase Free-Projekt in einer EU-Region anlegen. Datenbankpasswort privat aufbewahren.
2. Im SQL Editor den Inhalt von `supabase-setup.sql` ausführen. Die Tabellen haben Row Level Security, Mitglieder müssen ausdrücklich freigeschaltet werden.
3. Unter Authentication > Users drei Benutzer mit E-Mail-Adresse und je eigenem Passwort anlegen, ggf. E-Mail bestätigen. Öffentliche Registrierungen deaktivieren. Die Benutzer-UUIDs in `team_members` eintragen (siehe SQL-Datei). Passwörter niemals in GitHub oder Chat hinterlegen.
4. Projekt-URL und Publishable Key (sb_publishable_...) in `team-config.js` eintragen. Kein Secret Key, kein service_role Key.
5. GitHub Pages veröffentlicht die Änderung. Im Portal unter Team & Login anmelden. Der erste Benutzer entscheidet, ob der vorhandene lokale Zeitplan oder die Standardvorlage den Teamplan initialisiert.
6. Mit zwei getrennten Browserprofilen testen: Aufgabe ändern, Synchronisierung abwarten, im zweiten Profil prüfen. Außerdem Login eines nicht freigeschalteten Kontos, Konflikterkennung und JSON-Export prüfen.

Der Teamplan wird etwa alle 10 Sekunden abgefragt. Speichern erfolgt automatisch nach Änderungen, mit Versionsprüfung. Konflikte werden angezeigt; vor Übernahme des Serverstands wird ein JSON-Backup angeboten. Der Teammodus speichert eine lokale Entwurfskopie zur Wiederherstellung. Auf gemeinsam genutzten PCs abmelden. Die öffentliche Website enthält weiterhin die bisherigen allgemeinen Projektinformationen und die Standardvorlage; nur die gemeinsamen Änderungen sind durch Anmeldung geschützt. Kein Passwort oder persönlicher Inhalt gehört in das öffentliche Repository.


## Gastkonto (ab V1.57)

1. Im bestehenden Supabase-Projekt `supabase-guest-access.sql` ausführen. Die Migration ändert keine Teamdaten oder vorhandenen Konten.
2. Unter Authentication > Users ein separates Konto mit bestätigter E-Mail-Adresse und privat vergebenem Passwort erstellen. Öffentliche Registrierung bleibt deaktiviert.
3. Die UUID ausschließlich in `team_guests` eintragen, niemals in `team_members` (SQL-Beispiel am Ende der Migration).
4. Gast in getrenntem Browserprofil anmelden. Gemeinsame Daten müssen lesbar sein, Schreibversuche durch RLS abgewiesen werden. Auch bestehende Teamkonten prüfen.

Gäste lesen den gemeinsamen Serverstand ohne lokale Entwürfe oder Migrationen zu speichern. Downloads und Simulation bleiben verfügbar. Die Prüfliste ist bisher lokal gespeichert; Gäste sehen nur die Vorlage. Statische Dateien auf GitHub Pages sind öffentlich. Keine Passwörter im Repository speichern.
