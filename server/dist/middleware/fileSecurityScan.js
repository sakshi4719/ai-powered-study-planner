"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.quarantineFile = exports.fileSecurityScan = exports.calculateFileHash = void 0;
const crypto_1 = require("crypto");
const promises_1 = require("fs/promises");
const logger_1 = require("@/utils/logger");
/**
 * Known malicious file signatures (magic bytes)
 */
const MALICIOUS_SIGNATURES = [
    // Executable files
    Buffer.from([0x4D, 0x5A]), // PE executable (MZ)
    Buffer.from([0x7F, 0x45, 0x4C, 0x46]), // ELF executable
    Buffer.from([0xFE, 0xED, 0xFA, 0xCE]), // Mach-O executable (32-bit)
    Buffer.from([0xFE, 0xED, 0xFA, 0xCF]), // Mach-O executable (64-bit)
    // Script files that could be dangerous
    Buffer.from('#!/bin/sh'), // Shell script
    Buffer.from('#!/bin/bash'), // Bash script
    Buffer.from('<?php'), // PHP script
    Buffer.from('<script'), // HTML with script
    Buffer.from('javascript:'), // JavaScript URL
    // Archive files that could contain malware
    Buffer.from([0x50, 0x4B, 0x03, 0x04]), // ZIP file (could contain executables)
    Buffer.from([0x52, 0x61, 0x72, 0x21]), // RAR file
];
/**
 * Suspicious content patterns
 */
const SUSPICIOUS_PATTERNS = [
    /eval\s*\(/gi, // JavaScript eval
    /document\.write/gi, // DOM manipulation
    /window\.location/gi, // Redirect attempts
    /XMLHttpRequest/gi, // AJAX requests
    /fetch\s*\(/gi, // Fetch API
    /<iframe/gi, // Embedded frames
    /<object/gi, // Embedded objects
    /<embed/gi, // Embedded content
    /on\w+\s*=/gi, // Event handlers (onclick, onload, etc.)
    /javascript:/gi, // JavaScript URLs
    /vbscript:/gi, // VBScript URLs
    /data:text\/html/gi, // Data URLs with HTML
];
/**
 * Calculate file hash for integrity checking
 */
const calculateFileHash = (buffer) => {
    return (0, crypto_1.createHash)('sha256').update(buffer).digest('hex');
};
exports.calculateFileHash = calculateFileHash;
/**
 * Check file signature against known malicious patterns
 */
const checkFileSignature = (buffer) => {
    for (const signature of MALICIOUS_SIGNATURES) {
        if (buffer.subarray(0, signature.length).equals(signature)) {
            return false; // Malicious signature found
        }
    }
    return true; // No malicious signature found
};
/**
 * Scan file content for suspicious patterns
 */
const scanFileContent = (content) => {
    const suspiciousFindings = [];
    for (const pattern of SUSPICIOUS_PATTERNS) {
        const matches = content.match(pattern);
        if (matches) {
            suspiciousFindings.push(`Suspicious pattern found: ${pattern.source}`);
        }
    }
    return suspiciousFindings;
};
/**
 * Validate file extension against MIME type
 */
const validateFileExtension = (filename, mimeType) => {
    const extension = filename.toLowerCase().split('.').pop();
    const validMimeTypes = {
        'pdf': ['application/pdf'],
        'txt': ['text/plain'],
        'md': ['text/markdown', 'text/plain'],
        'docx': ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    };
    if (!extension || !validMimeTypes[extension]) {
        return false;
    }
    return validMimeTypes[extension].includes(mimeType);
};
/**
 * File security scanning middleware
 */
const fileSecurityScan = async (req, res, next) => {
    if (!req.file) {
        return next();
    }
    try {
        const file = req.file;
        const filename = file.originalname;
        const mimeType = file.mimetype;
        // Validate file extension against MIME type
        if (!validateFileExtension(filename, mimeType)) {
            logger_1.logger.warn('File extension/MIME type mismatch', {
                filename,
                mimeType,
                ip: req.ip,
            });
            return res.status(400).json({
                success: false,
                error: {
                    code: 'FILE_TYPE_MISMATCH',
                    message: 'File extension does not match content type',
                    timestamp: new Date().toISOString(),
                    requestId: req.headers['x-request-id'] || 'unknown',
                },
            });
        }
        // Read file buffer for scanning
        let fileBuffer;
        if (file.buffer) {
            fileBuffer = file.buffer;
        }
        else if (file.path) {
            fileBuffer = await (0, promises_1.readFile)(file.path);
        }
        else {
            logger_1.logger.error('File buffer or path not available for security scan');
            return res.status(500).json({
                success: false,
                error: {
                    code: 'FILE_SCAN_ERROR',
                    message: 'Unable to scan file for security',
                    timestamp: new Date().toISOString(),
                    requestId: req.headers['x-request-id'] || 'unknown',
                },
            });
        }
        // Check file signature
        if (!checkFileSignature(fileBuffer)) {
            logger_1.logger.warn('Malicious file signature detected', {
                filename,
                mimeType,
                ip: req.ip,
                fileSize: fileBuffer.length,
            });
            return res.status(400).json({
                success: false,
                error: {
                    code: 'MALICIOUS_FILE_DETECTED',
                    message: 'File contains malicious content',
                    timestamp: new Date().toISOString(),
                    requestId: req.headers['x-request-id'] || 'unknown',
                },
            });
        }
        // Scan text content for suspicious patterns (for text-based files)
        if (mimeType.startsWith('text/') || mimeType === 'application/pdf') {
            const content = fileBuffer.toString('utf-8');
            const suspiciousFindings = scanFileContent(content);
            if (suspiciousFindings.length > 0) {
                logger_1.logger.warn('Suspicious content detected in file', {
                    filename,
                    mimeType,
                    ip: req.ip,
                    findings: suspiciousFindings,
                });
                return res.status(400).json({
                    success: false,
                    error: {
                        code: 'SUSPICIOUS_CONTENT_DETECTED',
                        message: 'File contains suspicious content',
                        details: suspiciousFindings,
                        timestamp: new Date().toISOString(),
                        requestId: req.headers['x-request-id'] || 'unknown',
                    },
                });
            }
        }
        // Calculate and store file hash for integrity
        const fileHash = (0, exports.calculateFileHash)(fileBuffer);
        // Add security metadata to request
        req.fileSecurityMetadata = {
            hash: fileHash,
            scannedAt: new Date(),
            scanResults: {
                signatureCheck: 'passed',
                contentScan: 'passed',
                extensionValidation: 'passed',
            },
        };
        logger_1.logger.info('File security scan completed', {
            filename,
            mimeType,
            fileSize: fileBuffer.length,
            hash: fileHash,
            ip: req.ip,
        });
        next();
    }
    catch (error) {
        logger_1.logger.error('File security scan error:', error);
        res.status(500).json({
            success: false,
            error: {
                code: 'FILE_SCAN_ERROR',
                message: 'Error scanning file for security',
                timestamp: new Date().toISOString(),
                requestId: req.headers['x-request-id'] || 'unknown',
            },
        });
    }
};
exports.fileSecurityScan = fileSecurityScan;
/**
 * Quarantine suspicious files
 */
const quarantineFile = (fileHash, reason) => {
    logger_1.logger.warn('File quarantined', {
        fileHash,
        reason,
        timestamp: new Date().toISOString(),
    });
    // In a production environment, you might want to:
    // 1. Move the file to a quarantine directory
    // 2. Update a database record
    // 3. Send alerts to administrators
    // 4. Block the file hash from future uploads
};
exports.quarantineFile = quarantineFile;
//# sourceMappingURL=fileSecurityScan.js.map