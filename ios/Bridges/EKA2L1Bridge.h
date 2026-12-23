#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

/// Objective-C++ bridge to the C++17 EKA2L1 Symbian OS (S60v2 / EKA1) core.
/// When compiled without EKA2L1 linked (EKA2L1_ENABLED=0), runs an interactive
/// 176×208 diagnostic framebuffer so Phase 1 IPA builds verify display, haptics,
/// audio, and keypad routing immediately on iPhone 13 Pro Max.
@interface EKA2L1Bridge : NSObject

@property (nonatomic, readonly) BOOL isCoreLinked;
@property (nonatomic, readonly) BOOL isRunning;
@property (nonatomic, readonly) NSInteger frameWidth;
@property (nonatomic, readonly) NSInteger frameHeight;

- (instancetype)init;
- (BOOL)startWithDataDirectory:(NSString *)dataDir useJIT:(BOOL)useJIT;
- (void)stop;
- (void)pause;
- (void)resume;
- (void)sendScanCode:(int32_t)scanCode isDown:(BOOL)isDown;
- (BOOL)installSISAtPath:(NSString *)sisPath error:(NSError *_Nullable *_Nullable)error;
- (void)copyRGBAFramebufferTo:(uint8_t *)destination byteCount:(NSUInteger)byteCount;

@end

NS_ASSUME_NONNULL_END
