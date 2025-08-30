-- phpMyAdmin SQL Dump
-- version 4.9.7
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3306
-- Generation Time: Aug 30, 2025 at 05:53 AM
-- Server version: 10.6.5-MariaDB
-- PHP Version: 7.4.26

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET AUTOCOMMIT = 0;
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `snsu_canteen`
--

-- --------------------------------------------------------

--
-- Table structure for table `combos`
--

DROP TABLE IF EXISTS `combos`;
CREATE TABLE IF NOT EXISTS `combos` (
  `id` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `price` int(11) NOT NULL,
  `item_ids` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `image` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `combos`
--

INSERT INTO `combos` (`id`, `name`, `price`, `item_ids`, `image`, `created_at`) VALUES
('E6iVafH45jRmcyht', 'ricedog', 30, '[\"elPuiexLHu4xoaIT\",\"DzCooGXS-LnTmfdV\"]', '/images/1756301254299-391852553.png', '2025-08-27 13:27:35');

-- --------------------------------------------------------

--
-- Table structure for table `items`
--

DROP TABLE IF EXISTS `items`;
CREATE TABLE IF NOT EXISTS `items` (
  `id` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` enum('MEAL','SNACKS','DRINKS','BISCUIT') COLLATE utf8mb4_unicode_ci NOT NULL,
  `price` int(11) NOT NULL,
  `image` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `items`
--

INSERT INTO `items` (`id`, `name`, `category`, `price`, `image`, `created_at`) VALUES
('294avSAvj-UVpgns', 'chicken adobo', 'MEAL', 231, NULL, '2025-08-27 13:34:26'),
('5PqhHSMq3sDc-hYG', 'fried Chicken', 'MEAL', 213, NULL, '2025-08-27 13:34:17'),
('dYQDWphPBtG8XsAK', 'chciken bufallo', 'MEAL', 123123, NULL, '2025-08-27 13:34:34'),
('DzCooGXS-LnTmfdV', 'rice', 'MEAL', 20, '/images/1756300715667-656901992.webp', '2025-08-27 13:18:40'),
('elPuiexLHu4xoaIT', 'hodog', 'MEAL', 15, '/images/1756300845179-723072362.webp', '2025-08-27 13:20:47'),
('RqzqEJCtDDZsBD1P', 'Yumshot', 'SNACKS', 3232, NULL, '2025-08-27 13:34:03'),
('WjdWuKFzlX7DvhvB', 'BOOGEYMAN', 'SNACKS', 23, NULL, '2025-08-27 13:33:42'),
('YTffChpDhGDu-ZBg', 'chips', 'SNACKS', 15, '/images/1756301572838-55713752.png', '2025-08-27 13:32:53'),
('yXdMAiPoBQNjh5lN', 'crackings', 'SNACKS', 123, NULL, '2025-08-27 13:33:51');

-- --------------------------------------------------------

--
-- Table structure for table `students`
--

DROP TABLE IF EXISTS `students`;
CREATE TABLE IF NOT EXISTS `students` (
  `id` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `balance` int(65) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `students`
--

INSERT INTO `students` (`id`, `email`, `password`, `name`, `balance`, `created_at`) VALUES
('-8wrIAQYVAQgdZ2W', 'ace@gmail.com', 'dotaimba', 'ace', 871, '2025-08-27 11:29:58'),
('MSb929pUUliaUZZx', 'Uverru@gmail.com', '12345678', 'Uverru', 200, '2025-08-27 11:22:47');
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
