<?php
/**
 * config/autobuild-paused.php - master pause for the scheduled auto-builder.
 *
 * While this returns true, autobuild/cron.php publishes nothing (tools, apps,
 * guides or shop products), whatever AUTOBUILD_ENABLED says in
 * config/secrets.php on the server. Builds you start yourself from the admin
 * build chat still work.
 *
 * Paused on 19 Dec 2026 while the AdSense application is fixed: in 4 days the
 * builder published 15 pages, two of them near-duplicates of each other.
 * Set to false (or delete this file) to let it run again.
 */
return true;
