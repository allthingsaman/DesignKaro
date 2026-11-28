<?php
require __DIR__ . '/bootstrap.php';
$page = load_page('home');
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?= htmlspecialchars($page['title']) ?></title>
  <meta name="description" content="<?= htmlspecialchars($page['description']) ?>">
  <link rel="icon" href="/favicon.ico">
  <meta property="og:image" content="/og.jpg">
  <meta property="og:image:alt" content="The shop front at opening time">
  <link rel="stylesheet" href="css/site.css">
</head>
<body>
  <?php include 'partials/header.php'; ?>
  <main id="main" class="wrap">
    <h1><?= htmlspecialchars($page['heading']) ?></h1>
    <?php foreach ($page['notes'] as $note): ?>
      <p><a href="<?= $note['url'] ?>"><?= htmlspecialchars($note['title']) ?></a></p>
    <?php endforeach; ?>
    <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
  </main>
</body>
</html>
