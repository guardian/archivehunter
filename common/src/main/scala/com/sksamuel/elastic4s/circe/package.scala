/*
 * Adapted from the Elastic4s 6.7.8 Circe integration.
 * Upstream: https://github.com/Philippus/elastic4s/tree/v6.7.8
 *
 * Modified for ArchiveHunter to support newer Circe releases,
 * replacing Printer.pretty with Printer.print and updating
 * JSON decoding through io.circe.parser.
 *
 * SPDX-License-Identifier: Apache-2.0
 *
 * A copy of the upstream license is provided in
 * META-INF/LICENSE-elastic4s.txt.
 */

package com.sksamuel.elastic4s

import io.circe.{Decoder, Encoder, Json, Printer}
import io.circe.parser.decode

import scala.util.{Failure, Success, Try}

/**
 * ArchiveHunter compatibility adapter for Elastic4s 6.7.8
 * and newer Circe releases.
 *
 * Replaces the external elastic4s-circe dependency,
 * whose default printer uses the removed Printer.pretty API.
 */
package object circe {

  private def decodeDocument[T: Decoder](json: String): Try[T] =
    decode[T](json) match {
      case Right(value) => Success(value)
      case Left(error) => Failure(error)
    }

  implicit def indexableWithCirce[T](
    implicit encoder: Encoder[T],
    printer: Json => String = (json: Json) => Printer.noSpaces.print(json)
  ): Indexable[T] =
    new Indexable[T] {
      override def json(value: T): String =
        printer(encoder(value))
    }

  implicit def hitReaderWithCirce[T](
    implicit decoder: Decoder[T]
  ): HitReader[T] =
    new HitReader[T] {
      override def read(hit: Hit): Try[T] =
        decodeDocument[T](hit.sourceAsString)
    }

  implicit def aggReaderWithCirce[T](
    implicit decoder: Decoder[T]
  ): AggReader[T] =
    new AggReader[T] {
      override def read(json: String): Try[T] =
        decodeDocument[T](json)
    }
}
